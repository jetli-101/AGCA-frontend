const Footer = () => {
    return (
        <footer className="mt-auto px-3 py-4 pt-0 text-center text-xs dark:text-white-dark sm:px-6 sm:py-6 sm:text-sm">
            <span className="block sm:inline">&copy; {new Date().getFullYear()}</span>{' '}
            <span className="block sm:inline">SmoothSurf Technologies Limited | AI Client Acquisition Platform</span>
        </footer>
    );
};

export default Footer;
