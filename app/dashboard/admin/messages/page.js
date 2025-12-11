import MessagesAdmin from '@/components/admin/MessagesAdmin';

export default function MessagesPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Contact Messages</h1>
          <p className="text-gray-600">Manage and respond to customer inquiries</p>
        </div>
        <MessagesAdmin />
      </div>
    </div>
  );
}