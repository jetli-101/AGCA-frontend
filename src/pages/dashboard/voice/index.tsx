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

