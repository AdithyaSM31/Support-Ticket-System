import React, { useState, useEffect } from 'react';
import { fetchStats } from '../api';

const StatsDashboard = ({ refreshTrigger }) => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadStats();
    }, [refreshTrigger]);

    const loadStats = async () => {
        try {
            const response = await fetchStats();
            setStats(response.data);
        } catch (error) {
            console.error("Failed to load stats", error);
        } finally {
            setLoading(false);
        }
    };

    if (!stats) return <div className="text-center p-4">Loading stats...</div>;

    const { 
        total_tickets, 
        open_tickets, 
        avg_tickets_per_day, 
        priority_breakdown, 
        category_breakdown 
    } = stats;

    return (
        <div className="card mb-4">
            <div className="card-header">Dashboard Stats</div>
            <div className="card-body">
                <div className="row text-center mb-4">
                    <div className="col-md-4">
                        <div className="card bg-light">
                            <div className="card-body">
                                <h3 className="card-title">{total_tickets}</h3>
                                <p className="card-text">Total Tickets</p>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-4">
                        <div className="card bg-warning text-dark">
                            <div className="card-body">
                                <h3 className="card-title">{open_tickets}</h3>
                                <p className="card-text">Open Tickets</p>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-4">
                        <div className="card bg-info text-dark">
                            <div className="card-body">
                                <h3 className="card-title">{avg_tickets_per_day}</h3>
                                <p className="card-text">Avg Tickets / Day</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="row">
                    <div className="col-md-6">
                        <h5>Priority Breakdown</h5>
                        <ul className="list-group">
                            {Object.entries(priority_breakdown).map(([priority, count]) => (
                                <li key={priority} className="list-group-item d-flex justify-content-between align-items-center">
                                    {priority.charAt(0).toUpperCase() + priority.slice(1)}
                                    <span className="badge bg-primary rounded-pill">{count}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="col-md-6">
                        <h5>Category Breakdown</h5>
                        <ul className="list-group">
                            {Object.entries(category_breakdown).map(([category, count]) => (
                                <li key={category} className="list-group-item d-flex justify-content-between align-items-center">
                                    {category.charAt(0).toUpperCase() + category.slice(1)}
                                    <span className="badge bg-secondary rounded-pill">{count}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StatsDashboard;
