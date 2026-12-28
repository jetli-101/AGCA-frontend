'use client';

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { usePopper } from 'react-popper';

interface DropdownProps {
    button: React.ReactNode;
    children: React.ReactNode;
    btnClassName?: string;
    placement?: any;
    offset?: [number, number];
}

const Dropdown = forwardRef((props: DropdownProps, forwardedRef: any) => {
    const [visibility, setVisibility] = useState(false);
    const referenceRef = useRef<any>(null);
    const popperRef = useRef<any>(null);

    const { styles, attributes } = usePopper(referenceRef.current, popperRef.current, {
        placement: props.placement || 'bottom-end',
        modifiers: [
            {
                name: 'offset',
                options: {
                    offset: props.offset || [0, 0],
                },
            },
        ],
    });

    const handleDocumentClick = (event: MouseEvent) => {
        if (referenceRef.current?.contains(event.target as Node) || popperRef.current?.contains(event.target as Node)) {
            return;
        }
        setVisibility(false);
    };

    useEffect(() => {
        document.addEventListener('mousedown', handleDocumentClick);
        return () => document.removeEventListener('mousedown', handleDocumentClick);
    }, []);

    useImperativeHandle(forwardedRef, () => ({
        close() {
            setVisibility(false);
        },
    }));

    return (
        <>
            <button ref={referenceRef} type="button" className={props.btnClassName} onClick={() => setVisibility(!visibility)}>
                {props.button}
            </button>
            <div ref={popperRef} style={styles.popper} {...attributes.popper} className="z-50" onClick={() => setVisibility(!visibility)}>
                {visibility && props.children}
            </div>
        </>
    );
});

Dropdown.displayName = 'Dropdown';
export default Dropdown;
