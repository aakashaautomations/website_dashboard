import { useState, useEffect } from 'react';
import axios from 'axios';

// API Base URL - update this to match your backend URL
const API_BASE_URL = 'http://localhost:5000/api/v1/contact-us';

const ContactsPage = () => {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Modal states
  const [selectedContact, setSelectedContact] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Status update states
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [newStatus, setNewStatus] = useState('');

  // Fetch all contacts on component mount
  useEffect(() => {
    fetchAllContacts();
  }, []);

  const fetchAllContacts = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/get-all-contacts`);
      
      if (response.data.success) {
        setContacts(response.data.data);
      } else {
        setError('Failed to fetch contacts');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error fetching contacts');
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = async (contactId) => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/${contactId}`);
      
      if (response.data.success) {
        setSelectedContact(response.data.data);
        setIsModalOpen(true);
      } else {
        setError('Failed to fetch contact details');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error fetching contact details');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (contactId, currentStatus) => {
    setNewStatus(currentStatus);
    setSelectedContact(contacts.find(c => c.id === contactId));
    setStatusModalOpen(true);
  };

  const submitStatusUpdate = async () => {
    if (!selectedContact) return;
    
    try {
      setUpdatingStatus(true);
      const response = await axios.patch(`${API_BASE_URL}/${selectedContact.id}/status`, {
        status: newStatus
      });
      
      if (response.data.success) {
        // Update the contact in the list
        setContacts(prevContacts =>
          prevContacts.map(contact =>
            contact.id === selectedContact.id
              ? { ...contact, status: newStatus }
              : contact
          )
        );
        
        // Update selected contact if modal is open
        if (selectedContact) {
          setSelectedContact({ ...selectedContact, status: newStatus });
        }
        
        alert('Status updated successfully!');
        setStatusModalOpen(false);
      } else {
        alert('Failed to update status');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error updating status');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleDeleteContact = async (contactId) => {
    if (!window.confirm('Are you sure you want to delete this contact?')) {
      return;
    }
    
    try {
      const response = await axios.delete(`${API_BASE_URL}/${contactId}`);
      
      if (response.data.success) {
        // Remove contact from the list
        setContacts(prevContacts => prevContacts.filter(contact => contact.id !== contactId));
        
        // Close modal if the deleted contact is being viewed
        if (selectedContact && selectedContact.id === contactId) {
          setIsModalOpen(false);
          setSelectedContact(null);
        }
        
        alert('Contact deleted successfully!');
      } else {
        alert('Failed to delete contact');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error deleting contact');
    }
  };

  const getStatusBadgeColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'read':
      case 'resolved':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'spam':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading && contacts.length === 0) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-xl text-gray-600">Loading contacts...</div>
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
      <h1 className="text-3xl font-bold mb-8 text-gray-800">Contact Messages</h1>
      
      {/* Contacts Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subject</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {contacts.map((contact) => (
              <tr key={contact.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">{contact.fullName}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-500">{contact.email}</div>
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm text-gray-900 truncate max-w-xs">{contact.subject}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeColor(contact.status)}`}>
                    {contact.status || 'Pending'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-500">
                    {new Date(contact.createdAt).toLocaleDateString()}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <button
                    onClick={() => handleViewDetails(contact.id)}
                    className="text-blue-600 hover:text-blue-900 mr-3"
                  >
                    View
                  </button>
                  <button
                    onClick={() => handleUpdateStatus(contact.id, contact.status)}
                    className="text-green-600 hover:text-green-900 mr-3"
                  >
                    Status
                  </button>
                  <button
                    onClick={() => handleDeleteContact(contact.id)}
                    className="text-red-600 hover:text-red-900"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {contacts.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No contacts found.
          </div>
        )}
      </div>

      {/* View Details Modal */}
      {isModalOpen && selectedContact && (
        <div className="fixed inset-0 bg-blue-400/50  flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b">
              <h2 className="text-2xl font-bold text-gray-800">Contact Details</h2>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  setSelectedContact(null);
                }}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Name</label>
                  <p className="text-gray-900">{selectedContact.fullName}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Email</label>
                  <p className="text-gray-900">{selectedContact.email}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Phone</label>
                  <p className="text-gray-900">{selectedContact.phone || 'Not provided'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Status</label>
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeColor(selectedContact.status)}`}>
                    {selectedContact.status || 'Pending'}
                  </span>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-600 mb-1">Subject</label>
                  <p className="text-gray-900">{selectedContact.subject}</p>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-600 mb-1">Message</label>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-gray-900 whitespace-pre-wrap">{selectedContact.message}</p>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Created At</label>
                  <p className="text-gray-900">{new Date(selectedContact.createdAt).toLocaleString()}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Last Updated</label>
                  <p className="text-gray-900">{new Date(selectedContact.updatedAt).toLocaleString()}</p>
                </div>
              </div>
            </div>
            
            <div className="flex justify-end gap-3 p-6 border-t bg-gray-50">
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  setSelectedContact(null);
                }}
                className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300"
              >
                Close
              </button>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  handleUpdateStatus(selectedContact.id, selectedContact.status);
                }}
                className="px-4 py-2 text-white bg-green-600 rounded-lg hover:bg-green-700"
              >
                Update Status
              </button>
              <button
                onClick={() => handleDeleteContact(selectedContact.id)}
                className="px-4 py-2 text-white bg-red-600 rounded-lg hover:bg-red-700"
              >
                Delete Contact
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Update Status Modal */}
      {statusModalOpen && selectedContact && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="flex justify-between items-center p-6 border-b">
              <h2 className="text-xl font-bold text-gray-800">Update Contact Status</h2>
              <button
                onClick={() => {
                  setStatusModalOpen(false);
                  setSelectedContact(null);
                }}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>
            
            <div className="p-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Contact: {selectedContact.name}
              </label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="pending">Pending</option>
                <option value="read">Read</option>
                <option value="resolved">Resolved</option>
                <option value="spam">Spam</option>
              </select>
            </div>
            
            <div className="flex justify-end gap-3 p-6 border-t bg-gray-50">
              <button
                onClick={() => {
                  setStatusModalOpen(false);
                  setSelectedContact(null);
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
                {updatingStatus ? 'Updating...' : 'Update Status'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContactsPage;