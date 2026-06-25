import React, { useState, useEffect } from 'react';
import axios from 'axios';

// API Base URL - update this to match your backend URL
const API_BASE_URL = 'http://localhost:5000/api/v1/enquiries';

const EnquiriesPage = () => {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Modal states
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Status update states
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [newNotes, setNewNotes] = useState('');

  // Fetch all enquiries on component mount
  useEffect(() => {
    fetchAllEnquiries();
  }, []);

  const fetchAllEnquiries = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/get-all-enquiries`);
      
      if (response.data.success) {
        setEnquiries(response.data.data);
      } else {
        setError('Failed to fetch enquiries');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error fetching enquiries');
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = async (enquiryId) => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/${enquiryId}`);
      
      if (response.data.success) {
        setSelectedEnquiry(response.data.data);
        setIsModalOpen(true);
      } else {
        setError('Failed to fetch enquiry details');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error fetching enquiry details');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (enquiryId, currentStatus, currentNotes) => {
    setNewStatus(currentStatus || 'pending');
    setNewNotes(currentNotes || '');
    setSelectedEnquiry(enquiries.find(e => e.id === enquiryId));
    setStatusModalOpen(true);
  };

  const submitStatusUpdate = async () => {
    if (!selectedEnquiry) return;
    
    try {
      setUpdatingStatus(true);
      const response = await axios.patch(`${API_BASE_URL}/${selectedEnquiry.id}/status`, {
        status: newStatus,
        notes: newNotes
      });
      
      if (response.data.success) {
        // Update the enquiry in the list
        setEnquiries(prevEnquiries =>
          prevEnquiries.map(enquiry =>
            enquiry.id === selectedEnquiry.id
              ? { ...enquiry, status: newStatus, notes: newNotes }
              : enquiry
          )
        );
        
        // Update selected enquiry if modal is open
        if (selectedEnquiry) {
          setSelectedEnquiry({ ...selectedEnquiry, status: newStatus, notes: newNotes });
        }
        
        alert('Enquiry updated successfully!');
        setStatusModalOpen(false);
      } else {
        alert('Failed to update enquiry');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error updating enquiry');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleDeleteEnquiry = async (enquiryId) => {
    if (!window.confirm('Are you sure you want to delete this enquiry?')) {
      return;
    }
    
    try {
      const response = await axios.delete(`${API_BASE_URL}/${enquiryId}`);
      
      if (response.data.success) {
        // Remove enquiry from the list
        setEnquiries(prevEnquiries => prevEnquiries.filter(enquiry => enquiry.id !== enquiryId));
        
        // Close modal if the deleted enquiry is being viewed
        if (selectedEnquiry && selectedEnquiry.id === enquiryId) {
          setIsModalOpen(false);
          setSelectedEnquiry(null);
        }
        
        alert('Enquiry deleted successfully!');
      } else {
        alert('Failed to delete enquiry');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error deleting enquiry');
    }
  };

  const getStatusBadgeColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'resolved':
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'in-progress':
      case 'in progress':
        return 'bg-blue-100 text-blue-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading && enquiries.length === 0) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-xl text-gray-600">Loading enquiries...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-xl text-red-600">{error}</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Customer Enquiries</h1>
        <p className="text-gray-600 mt-2">Manage and track all customer enquiries</p>
      </div>
      
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-600 mb-1">Total Enquiries</div>
          <div className="text-2xl font-bold text-gray-800">{enquiries.length}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-600 mb-1">Pending</div>
          <div className="text-2xl font-bold text-yellow-600">
            {enquiries.filter(e => e.status?.toLowerCase() === 'pending').length}
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-600 mb-1">In Progress</div>
          <div className="text-2xl font-bold text-blue-600">
            {enquiries.filter(e => e.status?.toLowerCase() === 'in-progress').length}
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-600 mb-1">Resolved</div>
          <div className="text-2xl font-bold text-green-600">
            {enquiries.filter(e => e.status?.toLowerCase() === 'resolved').length}
          </div>
        </div>
      </div>
      
      {/* Enquiries Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {enquiries.map((enquiry) => (
                <tr key={enquiry.id} className="hover:bg-gray-50">
                  
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{enquiry.fullName}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-500">{enquiry.email}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{enquiry.enquiryType || 'General'}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeColor(enquiry.status)}`}>
                      {enquiry.status || 'Pending'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-500">
                      {new Date(enquiry.createdAt).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button
                      onClick={() => handleViewDetails(enquiry.id)}
                      className="text-blue-600 hover:text-blue-900 mr-3"
                    >
                      View
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(enquiry.id, enquiry.status, enquiry.notes)}
                      className="text-green-600 hover:text-green-900 mr-3"
                    >
                      Update
                    </button>
                    <button
                      onClick={() => handleDeleteEnquiry(enquiry.id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {enquiries.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No enquiries found.
          </div>
        )}
      </div>

      {/* View Details Modal */}
      {isModalOpen && selectedEnquiry && (
        <div className="fixed inset-0 bg-blue-400/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b sticky top-0 bg-white">
              <h2 className="text-2xl font-bold text-gray-800">Enquiry Details</h2>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  setSelectedEnquiry(null);
                }}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              {/* Header Information */}
              <div className="bg-gray-50 p-4 rounded-lg mb-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Status</label>
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeColor(selectedEnquiry.status)}`}>
                      {selectedEnquiry.status || 'Pending'}
                    </span>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Created</label>
                    <p className="text-sm text-gray-900">{new Date(selectedEnquiry.createdAt).toLocaleString()}</p>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Last Updated</label>
                    <p className="text-sm text-gray-900">{new Date(selectedEnquiry.updatedAt).toLocaleString()}</p>
                  </div>
                </div>
              </div>

              {/* Contact Information */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3 border-b pb-2">Contact Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">Full Name</label>
                    <p className="text-gray-900">{selectedEnquiry.fullName}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">Email Address</label>
                    <p className="text-gray-900">{selectedEnquiry.email}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">Phone Number</label>
                    <p className="text-gray-900">{selectedEnquiry.phone || 'Not provided'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">Enquiry Type</label>
                    <p className="text-gray-900">{selectedEnquiry.enquiryType || 'General'}</p>
                  </div>
                </div>
              </div>

              {/* Enquiry Details */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3 border-b pb-2">Enquiry Details</h3>
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">Subject</label>
                    <p className="text-gray-900 font-medium">{selectedEnquiry.subject}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">Message</label>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <p className="text-gray-900 whitespace-pre-wrap">{selectedEnquiry.description}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Admin Notes */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3 border-b pb-2">Admin Notes</h3>
                <div className="bg-yellow-50 p-4 rounded-lg">
                  {selectedEnquiry.notes ? (
                    <p className="text-gray-700 whitespace-pre-wrap">{selectedEnquiry.notes}</p>
                  ) : (
                    <p className="text-gray-400 italic">No notes added yet.</p>
                  )}
                </div>
              </div>
            </div>
            
            <div className="flex justify-end gap-3 p-6 border-t bg-gray-50 sticky bottom-0">
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  setSelectedEnquiry(null);
                }}
                className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300"
              >
                Close
              </button>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  handleUpdateStatus(selectedEnquiry.id, selectedEnquiry.status, selectedEnquiry.notes);
                }}
                className="px-4 py-2 text-white bg-green-600 rounded-lg hover:bg-green-700"
              >
                Update Status & Notes
              </button>
              <button
                onClick={() => handleDeleteEnquiry(selectedEnquiry.id)}
                className="px-4 py-2 text-white bg-red-600 rounded-lg hover:bg-red-700"
              >
                Delete Enquiry
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Update Status Modal */}
      {statusModalOpen && selectedEnquiry && (
        <div className="fixed inset-0 bg-blue-400/50 bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="flex justify-between items-center p-6 border-b">
              <h2 className="text-xl font-bold text-gray-800">Update Enquiry</h2>
              <button
                onClick={() => {
                  setStatusModalOpen(false);
                  setSelectedEnquiry(null);
                }}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Enquiry From: <span className="font-semibold">{selectedEnquiry.name}</span>
                </label>
                <div className="bg-gray-50 p-3 rounded-lg mb-3">
                  <p className="text-sm text-gray-600">Subject: {selectedEnquiry.subject}</p>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="pending">Pending</option>
                  <option value="in-progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Admin Notes
                </label>
                <textarea
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
 rows="4"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Add internal notes about this enquiry..."
                />
              </div>
            </div>
            
            <div className="flex justify-end gap-3 p-6 border-t bg-gray-50">
              <button
                onClick={() => {
                  setStatusModalOpen(false);
                  setSelectedEnquiry(null);
                }}
                className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300"
                disabled={updatingStatus}
              >
                Cancel
              </button>
              <button
                onClick={submitStatusUpdate}
                disabled={updatingStatus}
                className="px-4 py-2 text-white bg-green-600 rounded-lg hover:bg-green-700 disabled:opacity-50"
              >
                {updatingStatus ? 'Updating...' : 'Update Enquiry'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EnquiriesPage;