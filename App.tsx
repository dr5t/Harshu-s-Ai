
import React, { useState, useCallback, useEffect } from 'react';
import { Message, Role } from './types';
import { sendMessageStream, resetChat } from './services/geminiService';
import Header from './components/Header';
import ChatWindow from './components/ChatWindow';
import MessageInput from './components/MessageInput';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>(() => {
    try {
      const savedMessages = localStorage.getItem('chatMessages');
      return savedMessages
        ? JSON.parse(savedMessages)
        : [
            {
              role: Role.MODEL,
              content: "Hello! I'm Harshu's Ai. How can I assist you today?",
            },
          ];
    } catch (error) {
      console.error('Failed to parse messages from localStorage', error);
      return [
        {
          role: Role.MODEL,
          content: "Hello! I'm Harshu's Ai. How can I assist you today?",
        },
      ];
    }
  });

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem('chatMessages', JSON.stringify(messages));
    } catch (error) {
      console.error('Failed to save messages to localStorage', error);
    }
  }, [messages]);

  const handleSendMessage = useCallback(async (text: string, file?: File) => {
    if (!text.trim() && !file) return;

    setIsLoading(true);
    setError(null);

    let userMessage: Message = { role: Role.USER, content: text };
    
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const dataUrl = reader.result as string;
        
        if (file.type.startsWith('image/')) {
          userMessage.imageUrl = dataUrl;
        } else if (file.type.startsWith('audio/')) {
            userMessage.audioUrl = dataUrl;
        }
        
        const base64 = dataUrl.split(',')[1];
        const attachmentForApi = { base64, mimeType: file.type };

        setMessages(prev => [...prev, userMessage]);
        await streamResponse(text, attachmentForApi);
      };
      reader.readAsDataURL(file);
    } else {
      setMessages(prev => [...prev, userMessage]);
      await streamResponse(text);
    }
  }, []);

  const streamResponse = async (text: string, attachment?: { base64: string; mimeType: string }) => {
    // Add a placeholder for the streaming response
    setMessages(prev => [...prev, { role: Role.MODEL, content: '' }]);

    try {
      const stream = await sendMessageStream(text, attachment);
      for await (const chunk of stream) {
        setMessages(prev => {
          const lastMessage = prev[prev.length - 1];
          if (lastMessage && lastMessage.role === Role.MODEL) {
            const updatedMessages = [...prev];
            updatedMessages[prev.length - 1] = {
              ...lastMessage,
              content: lastMessage.content + chunk.text,
            };
            return updatedMessages;
          }
          return prev;
        });
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred. Please try again.';
      setError(errorMessage);
       setMessages(prev => {
          const lastMessage = prev[prev.length - 1];
          if (lastMessage && lastMessage.role === Role.MODEL && lastMessage.content === '') {
            const updatedMessages = [...prev];
            updatedMessages[prev.length - 1] = {
              ...lastMessage,
              content: `Error: ${errorMessage}`,
            };
            return updatedMessages;
          }
          return [...prev, { role: Role.MODEL, content: `Error: ${errorMessage}` }];
        });
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };


  const handleClearChat = useCallback(() => {
    if (window.confirm('Are you sure you want to clear the conversation? This action cannot be undone.')) {
      setMessages([
        {
          role: Role.MODEL,
          content: "Hello! I'm Harshu's Ai. How can I assist you today?",
        },
      ]);
      resetChat();
    }
  }, []);

  return (
    <div className="flex flex-col h-screen bg-slate-900 text-slate-100 font-sans">
      <Header onClearChat={handleClearChat} />
      <ChatWindow messages={messages} isLoading={isLoading} />
      <MessageInput onSendMessage={handleSendMessage} isLoading={isLoading} />
       {error && <div className="text-center text-red-400 p-2">{error}</div>}
    </div>
  );
};

export default App;