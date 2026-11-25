import React, { useState, useRef, useEffect } from 'react';

export default function Dropdown({
    align = 'right',
    width = '48',
    contentClasses = 'py-1 bg-theme-card border border-theme-border text-theme-text',
    trigger,
    children,
}) {
    const [open, setOpen] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    let alignmentClasses = 'origin-top';
    if (align === 'left') {
        alignmentClasses = 'origin-top-left left-0';
    } else if (align === 'right') {
        alignmentClasses = 'origin-top-right right-0';
    }

    let widthClasses = 'w-48';
    if (width === '56') {
        widthClasses = 'w-56';
    } else if (width === '64') {
        widthClasses = 'w-64';
    }

    return (
        <div className="relative" ref={dropdownRef}>
            <div onClick={() => setOpen((prev) => !prev)}>
                {trigger}
            </div>

            {open && (
                <div
                    className={`absolute z-50 mt-2 rounded-2xl shadow-xl ${alignmentClasses} ${widthClasses}`}
                    onClick={() => setOpen(false)}
                >
                    <div className={`rounded-2xl ring-1 ring-black ring-opacity-5 ${contentClasses}`}>
                        {children}
                    </div>
                </div>
            )}
        </div>
    );
}
