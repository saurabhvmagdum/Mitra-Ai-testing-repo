'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { BrainCircuit, Loader, Mic, Pause, Play, Send, Square, User } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { getAiResponse, transcribeAudio } from '@/app/actions';
import { type Message } from '@/lib/types';
import { cn } from '@/lib/utils';

export default function ChatInterface() {
  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'mitra-intro',
      role: 'assistant',
      text: "Hello! I'm Mitra, your friendly AI assistant. Push the button below and let's talk.",
    },
  ]);
  const [status, setStatus] = useState<'idle' | 'recording' | 'transcribing' | 'replying'>('idle');
  const [activeAudio, setActiveAudio] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioPlayerRef = useRef<HTMLAudioElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({ top: scrollAreaRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages]);

  const handleStartRecording = async () => {
    if (status === 'recording') return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = async () => {
        setStatus('transcribing');
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64Audio = reader.result as string;
          try {
            const transcription = await transcribeAudio(base64Audio);

            if (!transcription.trim()) {
              toast({ variant: 'destructive', title: 'Empty recording', description: 'I couldn\'t hear anything. Please try again.' });
              setStatus('idle');
              return;
            }

            const userMessage: Message = { id: crypto.randomUUID(), role: 'user', text: transcription };
            const loadingMessage: Message = { id: crypto.randomUUID(), role: 'assistant', text: '', isLoading: true };

            setMessages((prev) => [...prev, userMessage, loadingMessage]);
            setStatus('replying');

            const aiResponse = await getAiResponse(
              [...messages, userMessage],
              transcription
            );
            
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === loadingMessage.id
                  ? { ...msg, text: aiResponse.text, audioUrl: aiResponse.audioUrl, isLoading: false }
                  : msg
              )
            );
            
            if (aiResponse.audioUrl && audioPlayerRef.current) {
                audioPlayerRef.current.src = aiResponse.audioUrl;
                audioPlayerRef.current.play().then(() => setActiveAudio(loadingMessage.id)).catch(e => console.error("Playback failed:", e));
            }

          } catch (error) {
            console.error(error);
            toast({ variant: 'destructive', title: 'An error occurred.', description: 'Could not process your request.' });
            setMessages(prev => prev.filter(m => !m.isLoading));
          } finally {
            setStatus('idle');
          }
        };
      };

      mediaRecorderRef.current.start();
      setStatus('recording');
    } catch (err) {
      console.error('Error accessing microphone:', err);
      toast({ variant: 'destructive', title: 'Microphone access denied', description: 'Please allow microphone access in your browser settings.' });
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && status === 'recording') {
      mediaRecorderRef.current.stop();
      // onstop handler will take over
    }
  };

  const togglePlay = (messageId: string, audioUrl?: string) => {
    if (activeAudio === messageId) {
      audioPlayerRef.current?.pause();
      setActiveAudio(null);
    } else if (audioUrl && audioPlayerRef.current) {
      audioPlayerRef.current.src = audioUrl;
      audioPlayerRef.current.play().catch(e => console.error("Playback failed:", e));
      setActiveAudio(messageId);
    }
  };

  useEffect(() => {
    const player = audioPlayerRef.current;
    const handleEnded = () => setActiveAudio(null);
    player?.addEventListener('ended', handleEnded);
    return () => player?.removeEventListener('ended', handleEnded);
  }, []);

  const StatusDisplay = () => {
    switch (status) {
      case 'recording':
        return <p className="text-sm text-primary animate-pulse">Recording... speak now</p>;
      case 'transcribing':
        return <p className="text-sm text-muted-foreground flex items-center gap-2"><Loader className="animate-spin w-4 h-4" />Transcribing...</p>;
      case 'replying':
        return <p className="text-sm text-muted-foreground flex items-center gap-2"><Loader className="animate-spin w-4 h-4" />Mitra is thinking...</p>;
      default:
        return <p className="text-sm text-muted-foreground">Push to talk</p>;
    }
  };

  return (
    <div className="flex h-screen w-full flex-col items-center justify-center p-4">
       <audio ref={audioPlayerRef} />
      <Card className="w-full max-w-2xl h-full max-h-[90vh] flex flex-col shadow-2xl">
        <CardHeader className="text-center">
          <CardTitle className="font-headline text-2xl flex items-center justify-center gap-2">
            <BrainCircuit className="text-primary h-8 w-8" /> Mitra AI
          </CardTitle>
        </CardHeader>
        <ScrollArea className="flex-grow" viewportRef={scrollAreaRef}>
          <CardContent className="space-y-6 p-6">
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  'flex items-start gap-3 animate-in fade-in slide-in-from-bottom-2',
                  message.role === 'user' ? 'justify-end' : 'justify-start'
                )}
              >
                {message.role === 'assistant' && (
                  <Avatar className="w-10 h-10 border-2 border-accent">
                    <AvatarFallback className="bg-accent">
                      <BrainCircuit className="text-accent-foreground" />
                    </AvatarFallback>
                  </Avatar>
                )}
                <div
                  className={cn(
                    'max-w-[80%] rounded-2xl p-4 text-white',
                    message.role === 'user'
                      ? 'bg-primary rounded-br-none'
                      : 'bg-accent text-accent-foreground rounded-bl-none',
                    message.isLoading && 'flex items-center justify-center'
                  )}
                >
                  {message.isLoading ? (
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-white rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                        <div className="w-2 h-2 bg-white rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                        <div className="w-2 h-2 bg-white rounded-full animate-bounce"></div>
                    </div>
                  ) : (
                    <p className="whitespace-pre-wrap">{message.text}</p>
                  )}
                  {message.audioUrl && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="mt-2 h-8 w-8 text-accent-foreground hover:bg-white/20"
                      onClick={() => togglePlay(message.id, message.audioUrl)}
                    >
                      {activeAudio === message.id ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
                    </Button>
                  )}
                </div>

                {message.role === 'user' && (
                  <Avatar className="w-10 h-10 border-2 border-primary">
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      <User />
                    </AvatarFallback>
                  </Avatar>
                )}
              </div>
            ))}
          </CardContent>
        </ScrollArea>
        <CardFooter className="flex-col gap-3 pt-6 border-t">
          <StatusDisplay />
          <Button
            size="icon"
            className={cn(
              "w-20 h-20 rounded-full shadow-lg transition-all duration-300 ease-in-out",
              status === 'recording' ? 'bg-red-500 hover:bg-red-600 scale-110' : 'bg-primary hover:bg-primary/90'
            )}
            onMouseDown={handleStartRecording}
            onMouseUp={handleStopRecording}
            onTouchStart={handleStartRecording}
            onTouchEnd={handleStopRecording}
            disabled={status !== 'idle' && status !== 'recording'}
          >
            {status === 'recording' ? (
              <Square className="h-8 w-8" />
            ) : (
              <Mic className="h-8 w-8" />
            )}
            <span className="sr-only">{status === 'recording' ? 'Stop recording' : 'Start recording'}</span>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
