import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GoogleGenAI } from '@google/genai';
import { ChatMessage, ChatRole, GroundingSource, Assistant } from '../types';
import { Icon } from './Icon';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

// Check for SpeechRecognition API
const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
const recognition = SpeechRecognition ? new SpeechRecognition() : null;
if (recognition) {
  recognition.continuous = false;
  recognition.lang = 'en-US';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
}

const SummaryModal: React.FC<{ summary: string; onClose: () => void }> = ({ summary, onClose }) => (
  <div className="absolute inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
    <div className="bg-gray-800 rounded-lg p-6 max-w-lg w-full">
      <h3 className="text-xl font-bold mb-4">Conversation Summary</h3>
      <p className="text-gray-300 whitespace-pre-wrap max-h-96 overflow-y-auto">{summary}</p>
      <button onClick={onClose} className="mt-6 w-full py-2 bg-blue-600 hover:bg-blue-700 rounded-lg">
        Close
      </button>
    </div>
  </div>
);

export const ChatView: React.FC<{ activeAssistant: Assistant }> = ({ activeAssistant }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isGroundedSearch, setIsGroundedSearch] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [showSummaryModal, setShowSummaryModal] = useState(false);
  const [summaryText, setSummaryText] = useState('');

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);
  
  useEffect(() => {
    // Start with a greeting message from the selected assistant
    setMessages([{ role: ChatRole.MODEL, text: `Hello! I'm ${activeAssistant.name}. How may I be of service to you today?` }]);
  }, [activeAssistant]);

  const handleSend = async (messageText = input) => {
    if (!messageText.trim() || isLoading) return;

    const userMessage: ChatMessage = { role: ChatRole.USER, text: messageText };
    const currentMessages = [...messages, userMessage];
    setMessages(currentMessages);
    setInput('');
    setIsLoading(true);

    const history = currentMessages.slice(1).map(msg => ({
      role: msg.role,
      parts: [{ text: msg.text }]
    }));
    // The last message is the current user prompt, which should not be in the history.
    history.pop(); 

    try {
      const config: any = {
        systemInstruction: activeAssistant.systemInstruction
      };
      if (isGroundedSearch) {
        config.tools = [{ googleSearch: {} }];
      }

      const responseStream = await ai.models.generateContentStream({
        model: 'gemini-2.5-flash',
        contents: [...history, { role: 'user', parts: [{ text: userMessage.text }] }],
        config,
      });

      let modelResponseText = '';
      let sources: GroundingSource[] = [];
      setMessages(prev => [...prev, { role: ChatRole.MODEL, text: '' }]);

      for await (const chunk of responseStream) {
        modelResponseText += chunk.text;
        
        if (isGroundedSearch && chunk.candidates?.[0]?.groundingMetadata?.groundingChunks) {
          const chunkSources: GroundingSource[] = chunk.candidates[0].groundingMetadata.groundingChunks
            .map((c: any) => c.web)
            .filter(Boolean)
            .map((web: any) => ({ uri: web.uri, title: web.title }));
          sources.push(...chunkSources);
        }

        setMessages(prev => {
          const newMessages = [...prev];
          const lastMessage = newMessages[newMessages.length - 1];
          lastMessage.text = modelResponseText;
          if (isGroundedSearch) {
            lastMessage.sources = sources.filter((source, index, self) => index === self.findIndex(s => s.uri === source.uri));
          }
          return newMessages;
        });
      }
    } catch (error) {
      console.error('Error sending message:', error);
      setMessages(prev => [...prev, { role: ChatRole.MODEL, text: 'Apologies, but I seem to be experiencing a technical malfunction.' }]);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleSummarize = async () => {
    if (messages.length < 2) return;
    setIsLoading(true);
    const conversationHistory = messages.slice(1)
        .map(msg => `${msg.role === 'user' ? 'User' : activeAssistant.name}: ${msg.text}`)
        .join('\n');
    
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Please provide a concise summary of the following conversation:\n\n${conversationHistory}`,
        });
        setSummaryText(response.text);
        setShowSummaryModal(true);
    } catch (error) {
        console.error("Error summarizing conversation:", error);
        setSummaryText("Sorry, I couldn't summarize the conversation.");
        setShowSummaryModal(true);
    } finally {
        setIsLoading(false);
    }
  };
  
  const handleVoiceInput = () => {
    if (!recognition || isListening) return;

    setIsListening(true);
    recognition.start();

    recognition.onresult = (event: any) => {
      const spokenText = event.results[0][0].transcript;
      setInput(spokenText);
      handleSend(spokenText);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);
    };
  };
  
  const sendButtonColor = 'bg-blue-600 hover:bg-blue-700';
  const userBubbleColor = 'bg-blue-600 rounded-br-none';

  return (
    <div className="flex flex-col h-full bg-gray-900">
        {showSummaryModal && <SummaryModal summary={summaryText} onClose={() => setShowSummaryModal(false)} />}
        <div className="p-2 bg-gray-900 border-b border-gray-800 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
                 <label htmlFor="grounding-toggle" className="flex items-center cursor-pointer">
                    <div className="relative">
                        <input type="checkbox" id="grounding-toggle" className="sr-only" checked={isGroundedSearch} onChange={() => setIsGroundedSearch(!isGroundedSearch)} />
                        <div className={`block ${isGroundedSearch ? 'bg-blue-600' : 'bg-gray-600'} w-12 h-6 rounded-full`}></div>
                        <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${isGroundedSearch ? 'translate-x-6' : ''}`}></div>
                    </div>
                    <div className="ml-3 text-white text-sm font-medium">Google Search</div>
                </label>
            </div>
             <button onClick={handleSummarize} disabled={isLoading || messages.length < 2} className="px-3 py-1.5 text-sm bg-gray-700 text-white rounded-lg hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5">
                <Icon className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25H12" /></Icon>
                Summarize
            </button>
        </div>
        <div className="flex-grow p-4 overflow-y-auto">
            <div className="max-w-3xl mx-auto space-y-4">
            {messages.map((msg, index) => (
                <div key={index}>
                    <div className={`flex ${msg.role === ChatRole.USER ? 'justify-end' : 'justify-start'}`}>
                        <div className={`px-4 py-2 rounded-2xl max-w-lg text-white ${msg.role === ChatRole.USER ? userBubbleColor : 'bg-gray-700 rounded-bl-none'}`}>
                            <p className="whitespace-pre-wrap">{msg.text || ' '}</p>
                        </div>
                    </div>
                    {msg.sources && msg.sources.length > 0 && (
                        <div className="flex justify-start mt-2">
                             <div className="text-xs text-gray-400">
                                <span className="font-semibold">Sources:</span>
                                <div className="flex flex-wrap gap-2 mt-1">
                                    {msg.sources.map((source, i) => (
                                        <a key={i} href={source.uri} target="_blank" rel="noopener noreferrer" className="bg-gray-700 px-2 py-1 rounded-md hover:bg-gray-600 truncate max-w-xs">
                                            {source.title || new URL(source.uri).hostname}
                                        </a>
                                    ))}
                                </div>
                             </div>
                        </div>
                    )}
                </div>
            ))}
            {isLoading && messages[messages.length - 1].role === ChatRole.USER && (
                <div className="flex justify-start">
                    <div className="px-4 py-2 rounded-2xl bg-gray-700 text-white rounded-bl-none">
                        <div className="flex items-center space-x-2">
                            <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></span>
                            <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce delay-150"></span>
                            <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce delay-300"></span>
                        </div>
                    </div>
                </div>
            )}
            <div ref={messagesEndRef} />
            </div>
        </div>
        <div className="p-4 bg-gray-900 border-t border-gray-800">
            <div className="max-w-3xl mx-auto flex items-center bg-gray-800 rounded-lg p-2">
            <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder={isListening ? 'Listening...' : "Type your message..."}
                className="flex-grow bg-transparent text-white placeholder-gray-500 focus:outline-none px-2"
                disabled={isLoading || isListening}
            />
            {recognition && (
                <button onClick={handleVoiceInput} disabled={isLoading} className={`p-2 rounded-full text-white transition-colors ${isListening ? 'bg-red-600 animate-pulse' : 'hover:bg-gray-700'}`}>
                    <Icon><path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 0 0 6-6v-1.5m-6 7.5a6 6 0 0 1-6-6v-1.5m12 9.75v-1.5a6 6 0 0 0-6-6m-6 6a6 6 0 0 0 6-6m-6 6H3.75m16.5 0H20.25m-16.5 0a6 6 0 0 1 6-6m6 6a6 6 0 0 0 6-6" /></Icon>
                </button>
            )}
            <button
                onClick={() => handleSend()}
                disabled={isLoading || !input.trim()}
                className={`p-2 rounded-full text-white disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors ml-2 ${sendButtonColor}`}
            >
                <Icon><path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" /></Icon>
            </button>
            </div>
        </div>
    </div>
  );
};
