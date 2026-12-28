import themeConfig from '@/theme.config';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

type Theme = 'light' | 'dark' | 'system';
type Menu = 'vertical' | 'collapsible-vertical' | 'horizontal';
type Layout = 'full' | 'boxed-layout';
type RTLClass = 'rtl' | 'ltr';
type Navbar = 'navbar-sticky' | 'navbar-floating' | 'navbar-static';

export interface ThemeConfigState {
    isDarkMode: boolean;
    sidebar: boolean;
    theme: Theme;
    menu: Menu;
    layout: Layout;
    rtlClass: RTLClass;
    animation: string;
    navbar: Navbar;
    locale: string;
    semidark: boolean;
}

const initialState: ThemeConfigState = {
    isDarkMode: false,
    sidebar: false,
    theme: themeConfig.theme,
    menu: themeConfig.menu,
    layout: themeConfig.layout,
    rtlClass: themeConfig.rtlClass,
    animation: themeConfig.animation,
    navbar: themeConfig.navbar,
    locale: themeConfig.locale,
    semidark: themeConfig.semidark,
};

const updateDarkMode = (state: ThemeConfigState, theme: Theme) => {
    if (theme === 'light') {
        state.isDarkMode = false;
    } else if (theme === 'dark') {
        state.isDarkMode = true;
    } else if (theme === 'system') {
        state.isDarkMode = window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
    }
    const bodyClassList = document.querySelector('body')?.classList;
    state.isDarkMode ? bodyClassList?.add('dark') : bodyClassList?.remove('dark');
};

const themeConfigSlice = createSlice({
    name: 'themeConfig',
    initialState,
    reducers: {
        toggleTheme(state, action: PayloadAction<Theme | undefined>) {
            const theme = action.payload || state.theme;
            localStorage.setItem('theme', theme);
            state.theme = theme;
            updateDarkMode(state, theme);
        },
        toggleMenu(state, action: PayloadAction<Menu | undefined>) {
            const menu = action.payload || state.menu;
            state.sidebar = false;
            localStorage.setItem('menu', menu);
            state.menu = menu;
        },
        toggleLayout(state, action: PayloadAction<Layout | undefined>) {
            const layout = action.payload || state.layout;
            localStorage.setItem('layout', layout);
            state.layout = layout;
        },
        toggleRTL(state, action: PayloadAction<RTLClass | undefined>) {
            const rtlClass = action.payload || state.rtlClass;
            localStorage.setItem('rtlClass', rtlClass);
            state.rtlClass = rtlClass;
            document.querySelector('html')?.setAttribute('dir', rtlClass || 'ltr');
        },
        toggleAnimation(state, action: PayloadAction<string | undefined>) {
            const animation = action.payload?.trim() || state.animation;
            localStorage.setItem('animation', animation);
            state.animation = animation;
        },
        toggleNavbar(state, action: PayloadAction<Navbar | undefined>) {
            const navbar = action.payload || state.navbar;
            localStorage.setItem('navbar', navbar);
            state.navbar = navbar;
        },
        toggleSemidark(state, action: PayloadAction<boolean | undefined>) {
            const semidark = action.payload === true;
            localStorage.setItem('semidark', String(semidark));
            state.semidark = semidark;
        },
        toggleLocale(state, action: PayloadAction<string | undefined>) {
            const locale = action.payload || state.locale;
            localStorage.setItem('i18nextLng', locale);
            state.locale = locale;
        },
        toggleSidebar(state) {
            state.sidebar = !state.sidebar;
        },
        setPageTitle(_state, action: PayloadAction<string>) {
            document.title = `${action.payload} | SmoothSurf AI`;
        },
    },
});

export const {
    toggleTheme,
    toggleMenu,
    toggleLayout,
    toggleRTL,
    toggleAnimation,
    toggleNavbar,
    toggleSemidark,
    toggleLocale,
    toggleSidebar,
    setPageTitle,
} = themeConfigSlice.actions;

export default themeConfigSlice.reducer;
