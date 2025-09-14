
import React from 'react';
import { Message, Role } from '../types';
import { UserIcon, ModelIcon } from './IconComponents';
import TypingIndicator from './TypingIndicator';

interface ChatMessageProps {
  message: Message;
}

// A more robust markdown-to-html converter
const formatContent = (content: string): string => {
  // Store code blocks and replace them with placeholders
  const codeBlocks: string[] = [];
  let processedContent = content.replace(
    /```(\w*)\n([\s\S]*?)\n```/g,
    (match, lang, code) => {
      const escapedCode = code
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
      const styledBlock = `<pre class="bg-slate-800 rounded-md p-4 my-2 overflow-x-auto text-sm font-mono"><code class="language-${lang}">${escapedCode}</code></pre>`;
      codeBlocks.push(styledBlock);
      return `__CODE_BLOCK_${codeBlocks.length - 1}__`;
    }
  );

  // Escape the rest of the HTML to prevent XSS
  processedContent = processedContent
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  // Process inline markdown (bold, italic, inline code)
  processedContent = processedContent
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code class="bg-slate-800/80 rounded px-1.5 py-0.5 font-mono text-sm text-amber-300">$1</code>');
  
  // Process lists
  processedContent = processedContent.replace(/^\s*-\s(.*)/gm, '<li>$1</li>');
  processedContent = processedContent.replace(/(<li>.*<\/li>(?:\s*<li>.*<\/li>)*)/gs, '<ul class="list-disc pl-6 my-2">$1</ul>');
  processedContent = processedContent.replace(/<\/li>\s*<li/g, '</li><li');

  // Convert remaining newlines to <br>
  processedContent = processedContent.replace(/\n/g, '<br />');

  // Restore code blocks
  processedContent = processedContent.replace(/__CODE_BLOCK_(\d+)__/g, (match, index) => {
    return codeBlocks[parseInt(index, 10)];
  });

  // Clean up extra <br> tags around blocks
  processedContent = processedContent.replace(/<br \/>\s*(<ul|<pre)/g, '$1');
  processedContent = processedContent.replace(/(<\/ul>|<\/pre>)\s*<br \/>/g, '$1');

  return processedContent;
};


const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === Role.USER;
  
  const bubbleClasses = isUser
    ? 'bg-indigo-600 text-white rounded-br-none'
    : 'bg-slate-700 text-slate-200 rounded-bl-none';
    
  const containerClasses = isUser
    ? 'flex items-end justify-end'
    : 'flex items-end justify-start';

  const Icon = isUser ? UserIcon : ModelIcon;
  const iconOrderClass = isUser ? 'order-2' : 'order-1';
  const bubbleOrderClass = isUser ? 'order-1 mr-2' : 'order-2 ml-2';

  // Show typing indicator for model's empty message placeholder
  if (message.role === Role.MODEL && message.content.trim() === '' && !message.imageUrl && !message.audioUrl) {
      return <TypingIndicator />;
  }

  return (
    <div className={`my-4 ${containerClasses}`}>
       <div className={`flex-shrink-0 ${iconOrderClass}`}>
        <Icon className="w-8 h-8 p-1.5 rounded-full bg-slate-800 text-slate-400" />
       </div>
       <div
          className={`px-4 py-3 rounded-2xl max-w-lg lg:max-w-2xl shadow-md ${bubbleClasses} ${bubbleOrderClass}`}
        >
          {message.imageUrl && (
            <img 
              src={message.imageUrl} 
              alt="User upload" 
              className="rounded-lg mb-2 max-w-xs max-h-64"
            />
          )}
           {message.audioUrl && (
            <audio 
              controls 
              src={message.audioUrl} 
              className="my-2 w-full max-w-xs"
            />
          )}
          {message.content && (
            <div 
              className="prose prose-invert prose-sm max-w-none" 
              dangerouslySetInnerHTML={{ __html: formatContent(message.content) }}
            />
          )}
       </div>
    </div>
  );
};

export default ChatMessage;