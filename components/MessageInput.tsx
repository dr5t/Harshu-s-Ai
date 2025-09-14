

import React, { useState, useRef, useEffect, KeyboardEvent, ChangeEvent } from 'react';
import { SendIcon, MicrophoneIcon, PaperclipIcon } from './IconComponents';

interface MessageInputProps {
  onSendMessage: (text: string, file?: File) => void;
  isLoading: boolean;
}

const MessageInput: React.FC<MessageInputProps> = ({ onSendMessage, isLoading }) => {
  const [text, setText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordError, setRecordError] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = `${scrollHeight}px`;
    }
  }, [text]);

  const handleSubmit = () => {
    if ((text.trim() || imageFile) && !isLoading) {
      onSendMessage(text, imageFile ?? undefined);
      setText('');
      setImageFile(null);
      setImagePreview(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleRecord = async () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
      return;
    }

    setRecordError(null);

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setRecordError("Audio recording is not supported in this browser.");
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const audioFile = new File([audioBlob], "audio-message.webm", { type: 'audio/webm' });
        onSendMessage(text, audioFile);
        setText('');
        stream.getTracks().forEach(track => track.stop());
      };
      
      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Error accessing microphone:", err);
      setRecordError("Microphone access denied. Please enable permissions in your browser settings.");
      setIsRecording(false);
    }
  };
  
  const handleAttachment = () => {
      fileInputRef.current?.click();
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => {
            setImagePreview(reader.result as string);
            setImageFile(file);
        };
        reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
      setImagePreview(null);
      setImageFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
  }

  useEffect(() => {
    // Cleanup on unmount
    return () => {
      mediaRecorderRef.current?.stop();
    };
  }, []);

  return (
    <footer className="bg-slate-800/70 backdrop-blur-sm border-t border-slate-700/50 p-4 sticky bottom-0">
      {imagePreview && (
          <div className="max-w-4xl mx-auto mb-2 relative w-fit">
              <img src={imagePreview} alt="Preview" className="max-h-24 rounded-lg" />
              <button 
                onClick={removeImage}
                className="absolute -top-2 -right-2 bg-slate-900/80 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs"
                aria-label="Remove image"
              >
                &times;
              </button>
          </div>
      )}
      <div className="max-w-4xl mx-auto flex items-center bg-slate-700 rounded-xl shadow-inner">
         <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange}
            accept="image/*"
            className="hidden"
         />
         <button
          onClick={handleAttachment}
          disabled={isLoading}
          className="m-2 p-3 rounded-full text-white bg-slate-600 hover:bg-slate-500 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-400"
          aria-label="Attach image"
        >
          <PaperclipIcon className="w-6 h-6" />
        </button>
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type your message or upload an image..."
          rows={1}
          className="w-full bg-transparent p-4 resize-none focus:outline-none text-slate-100 placeholder-slate-400 max-h-40"
          disabled={isLoading}
        />
        <button
          onClick={handleRecord}
          disabled={isLoading}
          className={`m-2 p-3 rounded-full text-white transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-400 ${
            isRecording
              ? 'bg-red-600 animate-pulse'
              : 'bg-slate-600 hover:bg-slate-500'
          }`}
          aria-label={isRecording ? 'Stop recording' : 'Start recording'}
        >
          <MicrophoneIcon className="w-6 h-6" />
        </button>
        <button
          onClick={handleSubmit}
          disabled={isLoading || (!text.trim() && !imageFile)}
          className="m-2 p-3 rounded-full bg-indigo-600 text-white disabled:bg-slate-600 disabled:cursor-not-allowed hover:bg-indigo-500 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-400"
          aria-label="Send message"
        >
          <SendIcon className="w-6 h-6" />
        </button>
      </div>
      {recordError && <p className="text-center text-xs text-red-400 mt-2">{recordError}</p>}
      <p className="text-center text-xs text-slate-500 mt-2">
        Press Shift+Enter for a new line.
      </p>
    </footer>
  );
};

export default MessageInput;