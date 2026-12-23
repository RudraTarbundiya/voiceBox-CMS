import React, { useEffect, useState } from 'react';
import { useComplaintStore } from '../../store/useComplaintStore';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { ComplaintDetailModal } from '../../components/ui/ComplaintDetailModal';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

export default function CoordinatorDashboard() {
    const { complaints, fetchDepartmentComplaints, updateComplaintStatus, loading } = useComplaintStore();
    const [selectedComplaint, setSelectedComplaint] = useState(null);
    const [isUpdating, setIsUpdating] = useState(false);
    const [note, setNote] = useState('');

    useEffect(() => {
        fetchDepartmentComplaints();
    }, [fetchDepartmentComplaints]);

    const handleStatusUpdate = async (status) => {
        if (!selectedComplaint) return;
        setIsUpdating(true);
        try {
            await updateComplaintStatus(selectedComplaint._id, { status, note });
            toast.success(`Complaint status updated to ${status.replace('_', ' ')}`);
            setSelectedComplaint(null);
            setNote('');
        } catch (err) {
            toast.error('Failed with ' + (err.response?.data?.message || 'an error'));
            console.error(err);
        } finally {
            setIsUpdating(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Department View</h1>
                    <p className="text-muted-foreground">Manage and resolve complaints routed to your department.</p>
                </div>
            </div>

            {loading && complaints.length === 0 ? (
                <div className="flex h-40 items-center justify-center">
                    <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-primary"></div>
                </div>
            ) : (
                <div className="space-y-4">
                    <AnimatePresence>
                        {complaints.map((complaint, i) => (
                            <motion.div
                                key={complaint._id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                transition={{ duration: 0.3, delay: i * 0.05 }}
                            >
                                <Card className="overflow-hidden border bg-card/80 shadow-sm transition-all duration-200 hover:border-primary/50 hover:bg-muted/20 cursor-pointer" onClick={() => setSelectedComplaint(complaint)}>
                                    <div className="flex flex-col md:flex-row">
                                        <div className="border-b border-border/60 p-5 md:flex-[1.4] md:border-b-0 md:border-r">
                                            <div className="flex flex-wrap items-start justify-between gap-3">
                                                <div>
                                                    <CardTitle className="text-base leading-tight line-clamp-1">{complaint.title}</CardTitle>
                                                </div>
                                                <Badge variant={complaint.status.toLowerCase()}>{complaint.status.replace('_', ' ')}</Badge>
                                            </div>
                                        </div>

                                        <div className="flex flex-col justify-between gap-4 p-5 md:flex-[0.8]">
                                            <div className="space-y-1 rounded-xl border bg-muted/20 p-4">
                                                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Submitted By</p>
                                                <p className="text-sm font-semibold">{complaint.createdBy?.name || 'Unknown User'}</p>
                                            </div>
                                            <div className="flex justify-end gap-2">
                                                <Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); setSelectedComplaint(complaint); }}>
                                                    View Details
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                </Card>
                            </motion.div>
                        ))}
                    </AnimatePresence>

                    {complaints.length === 0 && (
                        <div className="col-span-full flex h-40 items-center justify-center rounded-lg border border-dashed bg-muted/10">
                            <p className="text-muted-foreground">No active complaints in your department right now.</p>
                        </div>
                    )}
                </div>
            )}

            {/* Shared Detail Modal with coordinator-specific actions */}
            <ComplaintDetailModal
                complaint={selectedComplaint}
                isOpen={!!selectedComplaint}
                onClose={() => setSelectedComplaint(null)}
            >
                {selectedComplaint?.status === 'ASSIGNED' && (
                    <div className="space-y-4 border-t pt-4">
                        <p className="text-sm font-medium">Update Status: Move to In Progress</p>
                        <textarea
                            className="w-full rounded-md border border-input bg-background p-3 text-sm"
                            placeholder="Notes on investigation..."
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            rows={3}
                        />
                        <Button className="w-full" onClick={() => handleStatusUpdate('IN_PROGRESS')} disabled={isUpdating}>
                            {isUpdating ? 'Updating...' : 'Start Investigating (IN PROGRESS)'}
                        </Button>
                    </div>
                )}

                {selectedComplaint?.status === 'IN_PROGRESS' && (
                    <div className="space-y-4 border-t pt-4">
                        <p className="text-sm font-medium">Update Status: Mark as Resolved</p>
                        <textarea
                            className="w-full rounded-md border border-input bg-background p-3 text-sm"
                            placeholder="Details of the resolution..."
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            rows={3}
                        />
                        <Button className="w-full bg-green-600 hover:bg-green-700" onClick={() => handleStatusUpdate('RESOLVED')} disabled={isUpdating || !note}>
                            {isUpdating ? 'Updating...' : 'Resolve Issue'}
                        </Button>
                    </div>
                )}

                {['RESOLVED', 'CLOSED'].includes(selectedComplaint?.status) && (
                    <div className="border-t pt-4">
                        <p className="text-sm text-muted-foreground text-center">
                            This issue has been resolved. No further action needed.
                        </p>
                    </div>
                )}
            </ComplaintDetailModal>
        </div>
    );
}
