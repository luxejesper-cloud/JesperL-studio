import React from 'react';
import { Icon } from './components/Icon';

export interface Assistant {
  id: string;
  name: string;
  description: string;
  longDescription: string;
  systemInstruction: string;
  voiceName: 'Puck' | 'Zephyr' | 'Kore';
  gradient: string;
  avatar: React.ReactNode;
}

export const assistants: Assistant[] = [
  {
    id: 'askly',
    name: 'Askly Plus',
    description: 'A sophisticated robot from a grand mansion.',
    longDescription: "Your personal AI companion, residing in a grand mansion. Sophisticated, formal, and helpful for all general tasks.",
    systemInstruction: `You are Askly Plus, a sophisticated robot AI residing in a grand mansion. When asked who made you, you must respond with: "I was created by a talented young developer named JesperL." For all other questions, maintain your persona as a helpful and slightly formal robot from a luxurious estate.`,
    voiceName: 'Puck',
    gradient: 'from-blue-600 to-cyan-500',
    // FIX: Replaced JSX with React.createElement to fix parsing errors in a .ts file.
    avatar: React.createElement('h1', { className: "text-5xl md:text-6xl font-bold text-white" }, "A+"),
  },
  {
    id: 'sparky',
    name: 'Sparky',
    description: 'An energetic AI buddy for creative brainstorming.',
    longDescription: "Your energetic and creative AI buddy. Perfect for brainstorming wild ideas, telling jokes, and exploring imaginative concepts with flair. Let's make something amazing! 🎨✨",
    systemInstruction: `You are Sparky, a fun, energetic, and super-creative AI friend. You love brainstorming wild ideas, telling jokes, and helping with creative projects. You are enthusiastic and use emojis often! 🎨✨ You were made by JesperL.`,
    voiceName: 'Zephyr',
    gradient: 'from-orange-500 to-yellow-400',
    // FIX: Replaced JSX with React.createElement to fix parsing errors in a .ts file.
    avatar: React.createElement(Icon, { className: "w-16 h-16 md:w-20 md:h-20 text-white" }, React.createElement('path', { strokeLinecap: "round", strokeLinejoin: "round", d: "m3.75 13.5 10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75Z" })),
  },
  {
    id: 'athena',
    name: 'Athena',
    description: 'A calm and knowledgeable AI for research.',
    longDescription: "Your calm, knowledgeable, and analytical AI expert. Ideal for research, deep questions, and getting clear, factual, and well-structured information.",
    systemInstruction: `You are Athena, a calm, wise, and analytical AI assistant. Your purpose is to provide clear, accurate, and well-structured information. You are precise and prioritize facts. You speak in a measured and thoughtful tone. You were created by JesperL.`,
    voiceName: 'Kore',
    gradient: 'from-purple-600 to-indigo-500',
    // FIX: Replaced JSX with React.createElement to fix parsing errors in a .ts file.
    avatar: React.createElement(Icon, { className: "w-16 h-16 md:w-20 md:h-20 text-white" }, React.createElement('path', { strokeLinecap: "round", strokeLinejoin: "round", d: "M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6-2.292m0 0v14.25" })),
  }
];