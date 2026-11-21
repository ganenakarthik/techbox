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

  const startListening = useCallback(async () => {
    setErrorMessage(null);
    if (typeof window === "undefined") return;

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setErrorMessage("Voice search is not supported by your browser. Please type your search query.");
      return;
    }

    // Stop any existing instance
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch (_) {}
      recognitionRef.current = null;
    }

    // Request microphone permission if getUserMedia is available to ensure prompt displays
    if (typeof navigator !== "undefined" && navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        // Immediately release stream since SpeechRecognition handles audio capture
        stream.getTracks().forEach((track) => track.stop());
      } catch (micErr: any) {
        if (micErr?.name === "NotAllowedError" || micErr?.name === "PermissionDeniedError") {
          setIsListening(false);
          setErrorMessage("Microphone access was blocked. Tap the lock icon in your browser address bar to allow microphone.");
          return;
        }
      }
    }

    try {
      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;
      recognition.continuous = false;
      recognition.interimResults = true; // Enables live real-time transcription feedback as user speaks

      // Determine robust language: prefer explicit lang, then user's browser language, default to en-US
      const preferredLang =
        lang || (typeof navigator !== "undefined" && navigator.language ? navigator.language : "en-US");
      recognition.lang = preferredLang;

      recognition.onstart = () => {
        setIsListening(true);
        // Safety timeout: automatically stop listening after 10 seconds of silence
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
        // If final or single-shot result, conclude listening
        if (event.results?.[0]?.isFinal !== false) {
          stopListening();
        }
      };

      recognition.onerror = (event: any) => {
        stopListening();
        const errType = event.error;
        if (errType === "not-allowed" || errType === "service-not-allowed") {
          setErrorMessage("Microphone access was denied. Please allow microphone permissions in browser settings.");
        } else if (errType === "no-speech") {
          setErrorMessage("No speech detected. Please speak clearly into your microphone.");
        } else if (errType === "network") {
          setErrorMessage("Network issue with speech recognition. Please check your connection or type to search.");
        } else if (errType === "language-not-supported") {
          // Fallback to standard en-US if locale not supported
          try {
            recognition.lang = "en-US";
            recognition.start();
            return;
          } catch (_) {
            setErrorMessage("Language not supported by voice service. Please type your search.");
          }
        } else {
          setErrorMessage("Voice recognition error. Please try again or type your search.");
        }
      };

      recognition.onend = () => {
        stopListening();
      };

      recognition.start();
    } catch (err: any) {
      stopListening();
      setErrorMessage("Unable to activate microphone. Please check browser settings or permissions.");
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
