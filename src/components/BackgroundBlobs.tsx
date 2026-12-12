const BackgroundBlobs = () => {
    return (
        <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden block">
            <div
                className="absolute -top-24 -left-24 w-[650px] h-[650px] rounded-full"
                style={{
                    background: "radial-gradient(circle, rgba(30, 58, 138, 0.22) 0%, transparent 70%)"
                }}
            />
            <div
                className="absolute top-1/4 -right-24 w-[550px] h-[550px] rounded-full"
                style={{
                    background: "radial-gradient(circle, rgba(23, 37, 84, 0.24) 0%, transparent 70%)"
                }}
            />
            <div
                className="absolute -bottom-32 left-10 w-[650px] h-[650px] rounded-full"
                style={{
                    background: "radial-gradient(circle, rgba(30, 58, 138, 0.18) 0%, transparent 70%)"
                }}
            />
            <div
                className="absolute -bottom-20 right-10 w-[550px] h-[550px] rounded-full"
                style={{
                    background: "radial-gradient(circle, rgba(12, 74, 110, 0.18) 0%, transparent 70%)"
                }}
            />
        </div>
    );
};

export default BackgroundBlobs;
