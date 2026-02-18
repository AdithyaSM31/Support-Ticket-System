import React, { useState, useEffect } from 'react';
import { createTicket, classifyTicket } from '../api';

const TicketForm = ({ onTicketCreated }) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState('');
    const [priority, setPriority] = useState('');
    const [loading, setLoading] = useState(false);
    const [classifying, setClassifying] = useState(false);

    // Debounce classification
    useEffect(() => {
        const timer = setTimeout(async () => {
            if (description.length > 5) {
                setClassifying(true);
                try {
                    const response = await classifyTicket(description);
                    const { suggested_category, suggested_priority } = response.data;
                    if (suggested_category) setCategory(suggested_category);
                    if (suggested_priority) setPriority(suggested_priority);
                } catch (error) {
                    console.error("Classification failed", error);
                } finally {
                    setClassifying(false);
                }
            }
        }, 1000);

        return () => clearTimeout(timer);
    }, [description]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await createTicket({
                title,
                description,
                category: category || 'general',
                priority: priority || 'medium',
                status: 'open'
            });
            setTitle('');
            setDescription('');
            setCategory('general');
            setPriority('medium');
            if (onTicketCreated) onTicketCreated();
        } catch (error) {
            console.error("Failed to create ticket", error);
            alert("Error creating ticket");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="card mb-4">
            <div className="card-header">Submit a Ticket</div>
            <div className="card-body">
                <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                        <label className="form-label">Title</label>
                        <input 
                            type="text" 
                            className="form-control" 
                            value={title} 
                            onChange={(e) => setTitle(e.target.value)} 
                            required 
                            maxLength={200}
                        />
                    </div>
                    <div className="mb-3">
                        <label className="form-label">Description</label>
                        <textarea 
                            className="form-control" 
                            rows="4" 
                            value={description} 
                            onChange={(e) => setDescription(e.target.value)} 
                            required
                        ></textarea>
                        {classifying && <small className="text-muted">Analyzing request...</small>}
                    </div>
                    <div className="row">
                        <div className="col-md-6 mb-3">
                            <label className="form-label">Category</label>
                            <select 
                                className="form-select" 
                                value={category} 
                                onChange={(e) => setCategory(e.target.value)}
                            >
                                <option value="">Select Category</option>
                                <option value="billing">Billing</option>
                                <option value="technical">Technical</option>
                                <option value="account">Account</option>
                                <option value="general">General</option>
                            </select>
                        </div>
                        <div className="col-md-6 mb-3">
                            <label className="form-label">Priority</label>
                            <select 
                                className="form-select" 
                                value={priority} 
                                onChange={(e) => setPriority(e.target.value)}
                            >
                                <option value="">Select Priority</option>
                                <option value="low">Low</option>
                                <option value="medium">Medium</option>
                                <option value="high">High</option>
                                <option value="critical">Critical</option>
                            </select>
                        </div>
                    </div>
                    <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? 'Submitting...' : 'Submit Ticket'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default TicketForm;
