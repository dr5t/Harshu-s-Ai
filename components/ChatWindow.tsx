import React, { useRef, useEffect, useLayoutEffect, useState } from 'react';
import { Message } from '../types';
import ChatMessage from './ChatMessage';

interface ChatWindowProps {
  messages: Message[];
  isLoading: boolean;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ messages }) => {
  const scrollContainerRef = useRef<HTMLElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  
  // State to track if the user has manually scrolled away from the bottom.
  const [userHasScrolledUp, setUserHasScrolledUp] = useState(false);

  // This effect scrolls to the bottom only if the user hasn't scrolled up.
  // It runs after layout mutations, preventing visual flicker.
  useLayoutEffect(() => {
    if (!userHasScrolledUp) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, userHasScrolledUp]);

  // This effect adds a scroll listener to detect the user's scroll position.
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      // A small threshold to reliably detect if the user is at the bottom.
      const scrollThreshold = 20; // pixels
      const isAtBottom = container.scrollHeight - container.scrollTop <= container.clientHeight + scrollThreshold;
      
      // If the user scrolls up, we set the flag to pause auto-scrolling.
      // If they scroll back to the bottom, we clear the flag to resume it.
      setUserHasScrolledUp(!isAtBottom);
    };

    container.addEventListener('scroll', handleScroll, { passive: true });

    // Clean up the event listener on unmount.
    return () => container.removeEventListener('scroll', handleScroll);
  }, []); // Empty dependency array ensures this effect runs only once on mount.

  return (
    <main ref={scrollContainerRef} className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
      <div className="max-w-4xl mx-auto">
        {messages.map((msg, index) => (
          <ChatMessage key={index} message={msg} />
        ))}
        <div ref={chatEndRef} />
      </div>
    </main>
  );
};

export default ChatWindow;
