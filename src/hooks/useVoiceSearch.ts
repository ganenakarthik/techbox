"use client";

import { useState, useEffect, useRef, useCallback } from "react";

interface UseVoiceSearchOptions {
  onResult: (transcript: string) => void;
  lang?: string;
}

export function useVoiceSearch({ onResult, lang }: UseVoiceSearchOptions) {
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);
  const timeoutRef = useRef<any>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      setIsSupported(Boolean(SpeechRecognition));
    }
  }, []);

  const stopListening = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (_) {}
      recognitionRef.current = null;
    }
    setIsListening(false);
  }, []);

  // Synchronous start execution - CRITICAL FOR iOS SAFARI / WebKit user gesture compliance
  const startListening = useCallback(() => {
    setErrorMessage(null);
    if (typeof window === "undefined") return;

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setErrorMessage("Voice search is not supported by your browser. Please type to search.");
      return;
    }

    // Abort any lingering instance
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch (_) {}
      recognitionRef.current = null;
    }

    try {
      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;
      recognition.continuous = false;
      recognition.interimResults = true; // Live streaming speech feedback

      // Universal language support across iOS, Android, macOS, Windows
      const userLang = lang || (typeof navigator !== "undefined" && navigator.language ? navigator.language : "en-US");
      recognition.lang = userLang;

      recognition.onstart = () => {
        setIsListening(true);
        // Safety timeout of 10s
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => {
          stopListening();
        }, 10000);
      };

      recognition.onresult = (event: any) => {
        let transcript = "";
        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        const trimmed = transcript.trim();
        if (trimmed) {
          onResult(trimmed);
        }
        if (event.results?.[0]?.isFinal !== false) {
          stopListening();
        }
      };

      recognition.onerror = (event: any) => {
        stopListening();
        const err = event.error;
        if (err === "not-allowed" || err === "service-not-allowed") {
          setErrorMessage("Microphone access was denied. Please allow microphone permissions in your browser or device settings.");
        } else if (err === "no-speech") {
          setErrorMessage("No speech detected. Please speak clearly into your microphone.");
        } else if (err === "network") {
          setErrorMessage("Network issue with speech service. Please type to search.");
        } else if (err === "language-not-supported") {
          try {
            recognition.lang = "en-US";
            recognition.start();
            return;
          } catch (_) {
            setErrorMessage("Speech language not supported. Please type to search.");
          }
        } else {
          setErrorMessage("Voice recognition error. Please try again or type to search.");
        }
      };

      recognition.onend = () => {
        stopListening();
      };

      // Must be called synchronously within the user tap event stack
      recognition.start();
    } catch (err: any) {
      stopListening();
      setErrorMessage("Unable to access microphone. Please ensure microphone permissions are granted.");
    }
  }, [lang, onResult, stopListening]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (_) {}
      }
    };
  }, []);

  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  return {
    isListening,
    isSupported,
    errorMessage,
    clearError: () => setErrorMessage(null),
    startListening,
    stopListening,
    toggleListening,
  };
}
