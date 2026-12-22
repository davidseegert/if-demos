package main

import (
	"encoding/json"
	"flag"
	"fmt"
	"log"
	"net/http"
	"os"
	"strings"
	"sync"
	"time"

	"github.com/davidseegert/if-lang/pkg/engine"
	"github.com/davidseegert/if-lang/pkg/web"
)

type WebIO struct {
	inputChan chan string
	closeOnce sync.Once
	output    []string
	choices   []engine.ChoiceOption
	mu        sync.Mutex
}

func NewWebIO() *WebIO {
	return &WebIO{
		inputChan: make(chan string, 16),
		output:    []string{},
		choices:   nil,
	}
}

func (w *WebIO) bufferRaw(s string) {
	w.mu.Lock()
	defer w.mu.Unlock()
	w.output = append(w.output, s)
}

func (w *WebIO) Print(args ...interface{}) {
	w.bufferRaw(fmt.Sprint(args...))
}

func (w *WebIO) Printf(format string, args ...interface{}) {
	w.bufferRaw(fmt.Sprintf(format, args...))
}

func (w *WebIO) Println(args ...interface{}) {
	w.bufferRaw(fmt.Sprint(args...) + "\n")
}

func (w *WebIO) Close() {
	w.closeOnce.Do(func() {
		close(w.inputChan)
	})
}

func (w *WebIO) ReadInput() (string, error) {
	input, ok := <-w.inputChan
	if !ok {
		return "", fmt.Errorf("closed")
	}
	return strings.TrimSpace(input) + "\n", nil
}

func (w *WebIO) ReadPassword() (string, error) {
	return w.ReadInput()
}

func (w *WebIO) SetPrompt(prompt string) {}

func (w *WebIO) SetChoices(options []engine.ChoiceOption) {
	w.mu.Lock()
	defer w.mu.Unlock()
	if len(options) == 0 {
		w.choices = nil
		return
	}
	w.choices = make([]engine.ChoiceOption, len(options))
	copy(w.choices, options)
}

func (w *WebIO) GetChoices() []engine.ChoiceOption {
	w.mu.Lock()
	defer w.mu.Unlock()
	if w.choices == nil {
		return []engine.ChoiceOption{}
	}
	res := make([]engine.ChoiceOption, len(w.choices))
	copy(res, w.choices)
	return res
}

func (w *WebIO) FlushOutput() []string {
	w.mu.Lock()
	defer w.mu.Unlock()
	res := w.output
	w.output = []string{}
	return res
}

type SessionState struct {
	LastOutput  []string
	LastChoices []engine.ChoiceOption
}

func main() {
	flags := flag.NewFlagSet("server", flag.ExitOnError)
	lang := flags.String("lang", "EN", "Language setting for the game.")
	gameDir := flags.String("game", "data", "Setup the game directory.")
	port := flags.String("port", "8080", "Port to serve on")
	flags.Parse(os.Args[1:])

	cleanPort := strings.TrimPrefix(*port, ":")

	var currentEngine *engine.Engine
	var webIO *WebIO
	var engMu sync.Mutex
	var lastState SessionState
	var stateMu sync.Mutex

	startEngine := func() {
		engMu.Lock()
		defer engMu.Unlock()
		if currentEngine != nil {
			currentEngine.Running = false
		}
		if webIO != nil {
			webIO.Close()
		}
		io := NewWebIO()
		webIO = io

		stateMu.Lock()
		lastState = SessionState{}
		stateMu.Unlock()

		eng, err := engine.NewEngine(io, *gameDir, false, false, nil)
		if err != nil {
			log.Fatalf("Initialization failed: %v", err)
		}
		currentEngine = eng

		go func(e *engine.Engine) {
			e.Run(*lang)
		}(eng)
	}

	startEngine()

	mux := http.NewServeMux()
	mux.Handle("/", web.NewFileServer(*gameDir))

	mux.HandleFunc("/api/output", func(w http.ResponseWriter, r *http.Request) {
		engMu.Lock()
		io := webIO
		engMu.Unlock()
		if io == nil {
			w.Header().Set("Content-Type", "application/json")
			json.NewEncoder(w).Encode([]string{})
			return
		}
		out := io.FlushOutput()

		stateMu.Lock()
		if len(out) > 0 {
			lastState.LastOutput = out
		} else if r.URL.Query().Get("initial") == "1" {
			// On page reload/initial check, re-deliver last known output so screen never stays blank
			out = lastState.LastOutput
		}
		stateMu.Unlock()

		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(out)
	})

	mux.HandleFunc("/api/choices", func(w http.ResponseWriter, r *http.Request) {
		engMu.Lock()
		io := webIO
		engMu.Unlock()
		if io == nil {
			w.Header().Set("Content-Type", "application/json")
			json.NewEncoder(w).Encode([]engine.ChoiceOption{})
			return
		}
		choices := io.GetChoices()

		stateMu.Lock()
		if len(choices) > 0 {
			lastState.LastChoices = choices
		} else if r.URL.Query().Get("initial") == "1" {
			choices = lastState.LastChoices
		}
		stateMu.Unlock()

		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(choices)
	})

	mux.HandleFunc("/api/input", func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodPost {
			http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
			return
		}
		var req struct {
			Input string `json:"input"`
		}
		if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
			http.Error(w, err.Error(), 400)
			return
		}

		engMu.Lock()
		io := webIO
		engMu.Unlock()
		if io != nil {
			select {
			case io.inputChan <- req.Input:
			case <-time.After(3 * time.Second):
			}
		}
		w.WriteHeader(http.StatusOK)
	})

	mux.HandleFunc("/api/restart", func(w http.ResponseWriter, r *http.Request) {
		startEngine()
		w.WriteHeader(http.StatusOK)
	})

	log.Printf("Starting Visual Novel Server on http://localhost:%s", cleanPort)
	log.Fatal(http.ListenAndServe(":"+cleanPort, mux))
}
