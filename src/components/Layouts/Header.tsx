'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useDispatch, useSelector } from 'react-redux';
import { IconBell, IconMenu2, IconUser, IconLogout, IconSettings, IconMoon, IconSun, IconSearch } from '@tabler/icons-react';
import type { RootState } from '@/redux/rootReducer';
import { toggleSidebar, toggleTheme } from '@/redux/slices/themeConfigSlice';
import { logout } from '@/redux/slices/authSlice';
import Dropdown from '../Dropdown';

interface HeaderProps {
    isMobile?: boolean;
}

