import { useEffect, useRef, useState } from 'react';
import BreadCrumb from '@/components/BreadCrumb';
import { DefaultButton } from '@/components/Buttons';
import api from '@/utils/api';
import { API_URLS } from '@/utils/urlHelper';
import {
    IconMicrophone, IconMicrophoneOff, IconPlayerStop,
    IconMessage, IconRobot, IconUser, IconVolume,
    IconLoader2, IconPhoneCall, IconCheck, IconClock,
} from '@tabler/icons-react';

interface ChatMessage {
    role: 'user' | 'assistant';
    text: string;
    timestamp: Date;
}

export default function VoicePage() {
    const [listening, setListening] = useState(false);
    const [speaking, setSpeaking] = useState(false);
    const [processing, setProcessing] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [messages, setMessages] = useState<ChatMessage[]>([
        { role: 'assistant', text: 'Hello! I am the SmoothSurf AI Assistant. You can speak to me or type a message. I can give you status updates, launch agents, or help with anything on the platform.', timestamp: new Date() },
    ]);
    const [textInput, setTextInput] = useState('');
    const [supported, setSupported] = useState(true);
    const recognitionRef = useRef<any>(null);
    const chatEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (!SR) {
            setSupported(false);
            return;
        }
        const recognition = new SR();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onresult = (event: any) => {
            let finalText = '';
            let interimText = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
                const t = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    finalText += t;
                } else {
                    interimText += t;
                }
            }
            setTranscript(finalText || interimText);
            if (finalText) {
                handleSend(finalText);
            }
        };

        recognition.onerror = () => setListening(false);
        recognition.onend = () => setListening(false);

        recognitionRef.current = recognition;
    }, []);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const toggleListening = () => {
        if (!recognitionRef.current) return;
        if (listening) {
            recognitionRef.current.stop();
            setListening(false);
        } else {
            setTranscript('');
            recognitionRef.current.start();
            setListening(true);
        }
    };

    const speakText = (text: string) => {
        if (!('speechSynthesis' in window)) return;
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.0;
        utterance.pitch = 1.0;
        utterance.lang = 'en-US';
        const voices = window.speechSynthesis.getVoices();
        const preferred = voices.find((v) => v.name.includes('Google') && v.lang.startsWith('en')) || voices.find((v) => v.lang.startsWith('en'));
        if (preferred) utterance.voice = preferred;
        utterance.onstart = () => setSpeaking(true);
        utterance.onend = () => setSpeaking(false);
        window.speechSynthesis.speak(utterance);
    };

    const handleSend = async (text: string) => {
        if (!text.trim()) return;
        const userMsg: ChatMessage = { role: 'user', text: text.trim(), timestamp: new Date() };
        setMessages((prev) => [...prev, userMsg]);
        setTextInput('');
        setTranscript('');
        setProcessing(true);

        try {
            const res = await api.post(API_URLS.agentVoiceChat, { text: text.trim() });
            const reply = res.data.response || 'I processed your request.';
            const assistantMsg: ChatMessage = { role: 'assistant', text: reply, timestamp: new Date() };
            setMessages((prev) => [...prev, assistantMsg]);
            speakText(reply);
        } catch {
            const errMsg: ChatMessage = { role: 'assistant', text: 'Sorry, I could not process that. Please try again.', timestamp: new Date() };
            setMessages((prev) => [...prev, errMsg]);
        }
        setProcessing(false);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend(textInput);
        }
    };

    return (
        <div className="flex h-[calc(100vh-4rem)] flex-col p-4">
            <BreadCrumb />
            <div className="mb-4 mt-2 flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">AI Voice Assistant</h1>
                    <p className="text-sm text-gray-500">Speak or type to interact with your AI agents</p>
                </div>
                <div className="flex items-center gap-2">
                    {speaking && (
                        <span className="flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-600">
                            <IconVolume size={14} /> Speaking...
                        </span>
                    )}
                    {listening && (
                        <span className="flex items-center gap-1 rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-red-600">
                            <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" /> Listening...
                        </span>
                    )}
                </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
                <div className="space-y-4">
                    {messages.map((msg, i) => (
                        <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            {msg.role === 'assistant' && (
                                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-orange-50">
                                    <IconRobot size={16} className="text-orange-600" />
                                </div>
                            )}
                            <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${
                                msg.role === 'user'
                                    ? 'bg-orange-600 text-white'
                                    : 'border border-gray-100 bg-gray-50 text-gray-800'
                            }`}>
                                <p className="text-sm leading-relaxed">{msg.text}</p>
                                <p className={`mt-1 text-[10px] ${msg.role === 'user' ? 'text-orange-200' : 'text-gray-400'}`}>
                                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </p>
                            </div>
                            {msg.role === 'user' && (
                                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-gray-100">
                                    <IconUser size={16} className="text-gray-600" />
                                </div>
                            )}
                        </div>
                    ))}
                    {processing && (
                        <div className="flex gap-3">
                            <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-orange-50">
                                <IconRobot size={16} className="text-orange-600" />
                            </div>
                            <div className="rounded-2xl border border-gray-100 bg-gray-50 px-4 py-3">
                                <IconLoader2 size={16} className="animate-spin text-orange-500" />
                            </div>
                        </div>
                    )}
                    {transcript && listening && (
                        <div className="flex justify-end gap-3">
                            <div className="max-w-[75%] rounded-2xl bg-orange-100 px-4 py-2.5">
                                <p className="text-sm italic text-orange-700">{transcript}...</p>
                            </div>
                        </div>
                    )}
                    <div ref={chatEndRef} />
                </div>
            </div>

            {/* Input Area */}
            <div className="mt-3 flex items-center gap-3 rounded-xl border border-gray-100 bg-white p-3 shadow-sm">
                <button
                    onClick={toggleListening}
                    disabled={!supported}
                    className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full transition ${
                        listening
                            ? 'animate-pulse bg-red-500 text-white'
                            : 'border-2 border-orange-200 bg-orange-50 text-orange-600 hover:bg-orange-100'
                    } disabled:cursor-not-allowed disabled:opacity-30`}
                >
                    {listening ? <IconMicrophoneOff size={22} /> : <IconMicrophone size={22} />}
                </button>

                <input
                    type="text"
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={listening ? 'Listening... speak now' : 'Type a message or click the mic to speak...'}
                    className="flex-1 rounded-lg border border-gray-200 px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-orange-300 focus:ring-2 focus:ring-orange-100"
                    disabled={processing}
                />

                <DefaultButton
                    variant="primary"
                    onClick={() => handleSend(textInput)}
                    disabled={!textInput.trim() || processing}
                    icon={<IconMessage size={16} />}
                >
                    Send
                </DefaultButton>
            </div>

            {!supported && (
                <p className="mt-2 text-center text-xs text-red-500">
                    Voice recognition is not supported in this browser. Use Chrome for voice features, or type your messages.
                </p>
            )}

            {/* Quick Actions */}
            <div className="mt-3 flex flex-wrap gap-2">
                {[
                    'What is the status?',
                    'Run the agents',
                    'Find new businesses',
                    'How many leads do we have?',
                    'Qualify the new leads',
                ].map((q) => (
                    <button
                        key={q}
                        onClick={() => handleSend(q)}
                        disabled={processing}
                        className="rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-600 transition hover:border-orange-200 hover:bg-orange-50 hover:text-orange-600 disabled:opacity-50"
                    >
                        {q}
                    </button>
                ))}
            </div>
        </div>
    );
}
