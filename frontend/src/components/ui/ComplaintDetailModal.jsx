import React, { useState } from 'react';
import { Modal } from './modal';
import { Badge } from './badge';
import { Button } from './button';
import { FileText, Download, Mic, Loader2 } from 'lucide-react';
import { useComplaintStore } from '../../store/useComplaintStore';
import toast from 'react-hot-toast';

const isAudioFile = (mimetype) => mimetype?.startsWith('audio/');

function AttachmentItem({ file, complaintId, attachmentIndex }) {
    const { getAttachmentSignedUrl } = useComplaintStore();
    const [loadingUrl, setLoadingUrl] = useState(false);

    const handleDownload = async () => {
        try {
            setLoadingUrl(true);
            const { signedUrl } = await getAttachmentSignedUrl(complaintId, attachmentIndex);
            // Open the signed URL in a new tab — it expires in 60 seconds
            window.open(signedUrl, '_blank');
        } catch (err) {
            toast.error('Failed to get download link. Please try again.');
        } finally {
            setLoadingUrl(false);
        }
    };

    return (
        <div className="rounded-xl border bg-card/80 p-4 shadow-sm transition-colors hover:border-primary/40 hover:bg-muted/20">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        {isAudioFile(file.mimetype) ? (
                            <Mic className="h-5 w-5" />
                        ) : (
                            <FileText className="h-5 w-5" />
                        )}
                    </div>
                    <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate text-sm font-semibold">{file.originalName}</p>
                            <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                                {isAudioFile(file.mimetype) ? 'Audio' : 'File'}
                            </span>
                        </div>
                        <p className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(1)} KB</p>
                    </div>
                </div>
                <Button
                    variant="outline"
                    size="sm"
                    className="gap-1 sm:self-center"
                    onClick={handleDownload}
                    disabled={loadingUrl}
                >
                    {loadingUrl ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                        <Download className="h-4 w-4" />
                    )}
                    {loadingUrl ? 'Loading...' : 'Download'}
                </Button>
            </div>
        </div>
    );
}

/**
 * Shared Complaint Detail Modal
 * Shows full complaint details with expandable attachment previews
 * Downloads use Cloudinary signed URLs with 60-second expiry
 */
export function ComplaintDetailModal({ complaint, isOpen, onClose, children }) {
    if (!complaint) return null;

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Complaint Details"
            className="max-w-2xl"
        >
            <div className="space-y-6">
                {/* Header */}
                <div>
                    <div className="flex justify-between items-center mb-2">
                        <h3 className="font-semibold text-lg">{complaint.title}</h3>
                        <Badge variant={complaint.status.toLowerCase()}>
                            {complaint.status.replace('_', ' ')}
                        </Badge>
                    </div>
                    <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                        <span>📁 {complaint.category}</span>
                        <span>🏢 Dept: {complaint.department}</span>
                        {complaint.assignedDepartment && (
                            <span>➡️ Assigned: {complaint.assignedDepartment}</span>
                        )}
                        <span>📅 {new Date(complaint.createdAt).toLocaleString()}</span>
                    </div>
                </div>

                {/* Description */}
                <div>
                    <p className="text-sm font-medium mb-2">Description</p>
                    <p className="text-sm text-muted-foreground bg-muted p-4 rounded-md whitespace-pre-wrap">
                        {complaint.description}
                    </p>
                </div>

                <div>
                    <p className="text-sm font-medium mb-2">Submitted By</p>
                    <div className="rounded-md border bg-muted/20 p-3">
                        <p className="text-sm font-medium">{complaint.createdBy?.name || 'Unknown User'}</p>
                        <p className="text-sm text-muted-foreground">{complaint.createdBy?.email || 'No email available'}</p>
                        <p className="text-xs text-muted-foreground mt-1">Department: {complaint.createdBy?.department || complaint.department}</p>
                    </div>
                </div>

                {/* Attachments */}
                {complaint.attachments && complaint.attachments.length > 0 && (
                    <div>
                        <p className="text-sm font-medium mb-3">
                            Attachments ({complaint.attachments.length})
                        </p>
                        <div className="space-y-2">
                            {complaint.attachments.map((file, idx) => (
                                <AttachmentItem
                                    key={idx}
                                    file={file}
                                    complaintId={complaint._id}
                                    attachmentIndex={idx}
                                />
                            ))}
                        </div>
                    </div>
                )}

                {/* Feedback */}
                {complaint.feedback && (
                    <div>
                        <p className="text-sm font-medium mb-2">User Feedback</p>
                        <div className="bg-primary/10 border-l-4 border-primary p-4 rounded-r-md">
                            <p className="text-sm font-semibold mb-1">
                                Rating: {complaint.feedback.rating}/10
                            </p>
                            <p className="text-sm text-muted-foreground">
                                "{complaint.feedback.comment}"
                            </p>
                        </div>
                    </div>
                )}

                {/* Role-specific actions */}
                {children}
            </div>
        </Modal>
    );
}
