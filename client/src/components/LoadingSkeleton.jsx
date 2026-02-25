const LoadingSkeleton = ({ rows = 5, type = 'table' }) => {
    if (type === 'cards') {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="card space-y-4">
                        <div className="skeleton h-4 w-20" />
                        <div className="skeleton h-8 w-16" />
                        <div className="skeleton h-3 w-32" />
                    </div>
                ))}
            </div>
        );
    }

    if (type === 'form') {
        return (
            <div className="card space-y-6 max-w-2xl">
                {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="space-y-2">
                        <div className="skeleton h-4 w-24" />
                        <div className="skeleton h-12 w-full" />
                    </div>
                ))}
                <div className="skeleton h-12 w-32" />
            </div>
        );
    }

    return (
        <div className="table-container">
            <table>
                <thead>
                    <tr>
                        {Array.from({ length: 5 }).map((_, i) => (
                            <th key={i}><div className="skeleton h-4 w-20" /></th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {Array.from({ length: rows }).map((_, i) => (
                        <tr key={i}>
                            {Array.from({ length: 5 }).map((_, j) => (
                                <td key={j}><div className="skeleton h-4 w-full" /></td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default LoadingSkeleton;
