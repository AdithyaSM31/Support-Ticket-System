import React, { useState, useEffect } from 'react';
import { fetchTickets, updateTicket } from '../api';

const TicketList = ({ refreshTrigger }) => {
    const [tickets, setTickets] = useState([]);
    const [filters, setFilters] = useState({ category: '', priority: '', status: '', search: '' });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        loadTickets();
    }, [filters, refreshTrigger]);

    const loadTickets = async () => {
        setLoading(true);
        try {
            const response = await fetchTickets(filters);
            setTickets(response.data);
        } catch (error) {
            console.error("Failed to load tickets", error);
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    const handleStatusChange = async (id, newStatus) => {
        try {
            await updateTicket(id, { status: newStatus });
            loadTickets(); // Refresh list to reflect changes
        } catch (error) {
            console.error("Failed to update status", error);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'open': return 'bg-success';
            case 'in_progress': return 'bg-warning text-dark';
            case 'resolved': return 'bg-info text-dark';
            case 'closed': return 'bg-secondary';
            default: return 'bg-primary';
        }
    };

    return (
        <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
                <span>Recent Tickets</span>
                <button className="btn btn-sm btn-outline-primary" onClick={loadTickets}>Refresh</button>
            </div>
            <div className="card-body">
                <div className="row mb-3 g-2">
                    <div className="col-md-3">
                        <select className="form-select" name="category" value={filters.category} onChange={handleFilterChange}>
                            <option value="">All Categories</option>
                            <option value="billing">Billing</option>
                            <option value="technical">Technical</option>
                            <option value="account">Account</option>
                            <option value="general">General</option>
                        </select>
                    </div>
                    <div className="col-md-3">
                        <select className="form-select" name="priority" value={filters.priority} onChange={handleFilterChange}>
                            <option value="">All Priorities</option>
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                            <option value="critical">Critical</option>
                        </select>
                    </div>
                    <div className="col-md-3">
                        <select className="form-select" name="status" value={filters.status} onChange={handleFilterChange}>
                            <option value="">All Statuses</option>
                            <option value="open">Open</option>
                            <option value="in_progress">In Progress</option>
                            <option value="resolved">Resolved</option>
                            <option value="closed">Closed</option>
                        </select>
                    </div>
                    <div className="col-md-3">
                        <input 
                            type="text" 
                            className="form-control" 
                            placeholder="Search..." 
                            name="search" 
                            value={filters.search} 
                            onChange={handleFilterChange} 
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="text-center">Loading tickets...</div>
                ) : (
                    <div className="list-group">
                        {tickets.map(ticket => (
                            <div key={ticket.id} className="list-group-item list-group-item-action">
                                <div className="d-flex w-100 justify-content-between">
                                    <h5 className="mb-1">{ticket.title}</h5>
                                    <div>
                                        <span className={`badge ${getStatusColor(ticket.status)} me-2`}>
                                            {ticket.status.replace('_', ' ')}
                                        </span>
                                        <small className="text-muted">{new Date(ticket.created_at).toLocaleString()}</small>
                                    </div>
                                </div>
                                <p className="mb-1 text-truncate" style={{maxWidth: '80%'}}>{ticket.description}</p>
                                <div className="d-flex justify-content-between align-items-center mt-2">
                                    <div>
                                        <span className="badge bg-light text-dark border me-1">Category: {ticket.category}</span>
                                        <span className="badge bg-light text-dark border">Priority: {ticket.priority}</span>
                                    </div>
                                    <div className="btn-group btn-group-sm">
                                        {['open', 'in_progress', 'resolved', 'closed'].map(s => (
                                            <button 
                                                key={s} 
                                                className={`btn btn-outline-secondary ${ticket.status === s ? 'active' : ''}`}
                                                onClick={() => handleStatusChange(ticket.id, s)}
                                                disabled={ticket.status === s}
                                            >
                                                {s.replace('_', ' ')}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ))}
                        {tickets.length === 0 && <div className="text-center text-muted">No tickets found.</div>}
                    </div>
                )}
            </div>
        </div>
    );
};

export default TicketList;
