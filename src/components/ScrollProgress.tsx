import { useEffect, useRef } from "react";

const ScrollProgress = () => {
    const barRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        let rafId = 0;

        const update = () => {
            rafId = 0;
            const el = barRef.current;
            if (!el) return;
            const totalHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
            const ratio = totalHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / totalHeight)) : 0;
            el.style.transform = `scaleX(${ratio})`;
        };

        const handleScroll = () => {
            if (!rafId) {
                rafId = requestAnimationFrame(update);
            }
        };

        update();
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => {
            window.removeEventListener("scroll", handleScroll);
            if (rafId) cancelAnimationFrame(rafId);
        };
    }, []);

    return (
        <div className="fixed top-0 left-0 right-0 h-1 bg-muted/30 z-[60] pointer-events-none">
            <div
                ref={barRef}
                className="h-full w-full origin-left bg-gradient-to-r from-primary via-accent to-secondary will-change-transform"
                style={{ transform: "scaleX(0)" }}
            />
        </div>
    );
};

export default ScrollProgress;
