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

