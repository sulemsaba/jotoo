import { useState } from 'react';
import toast from 'react-hot-toast';

interface Contact {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  created_at: string;
  is_read: boolean;
}

const mockContacts: Contact[] = [];

export function Contacts() {
  const [contacts] = useState<Contact[]>(mockContacts);

  const exportCSV = () => {
    const headers = ['Name', 'Email', 'Phone', 'Subject', 'Message', 'Date', 'Read'];
    const rows = contacts.map(c => [c.name, c.email, c.phone || '', c.subject, c.message, c.created_at, c.is_read ? 'Yes' : 'No']);
    const csv = [headers.join(','), ...rows.map(r => r.map(v => `"${v}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'contacts.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-end">
        <button onClick={exportCSV} className="inline-flex items-center gap-2 rounded border border-stroke px-4 py-2 text-sm font-medium text-black hover:bg-gray-2 dark:border-strokedark dark:text-white dark:hover:bg-meta-4 cursor-pointer">
          <svg className="fill-current" width="16" height="16" viewBox="0 0 16 16"><path d="M10 12H6l4 4 4-4h-3V0H6v4h4V2h1v10h-1z"/></svg>
          Export CSV
        </button>
      </div>

      <div className="rounded-sm border border-stroke bg-white px-5 pt-6 pb-2.5 shadow-default dark:border-strokedark dark:bg-boxdark sm:px-7.5">
        <h4 className="mb-6 text-xl font-semibold text-black dark:text-white">
          Contact Submissions ({contacts.length})
        </h4>
        <div className="flex flex-col">
          <div className="grid grid-cols-5 rounded-sm bg-gray-2 dark:bg-meta-4">
            <div className="p-2.5 xl:p-5"><h5 className="text-sm font-medium uppercase">Name</h5></div>
            <div className="p-2.5 xl:p-5"><h5 className="text-sm font-medium uppercase">Email</h5></div>
            <div className="p-2.5 xl:p-5"><h5 className="text-sm font-medium uppercase">Subject</h5></div>
            <div className="p-2.5 xl:p-5"><h5 className="text-sm font-medium uppercase">Date</h5></div>
            <div className="p-2.5 xl:p-5"><h5 className="text-sm font-medium uppercase">Status</h5></div>
          </div>
          <div className="py-10 text-center text-body dark:text-bodydark text-sm">
            No contact submissions yet. This feature needs a contact form endpoint.
          </div>
        </div>
      </div>
    </div>
  );
}
