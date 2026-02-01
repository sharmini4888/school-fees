import { useState } from 'react';
import { motion } from 'framer-motion';
import { FeeStructure } from '../../types/fee';
import { FeeStructureList } from '../../components/fees/FeeStructureList';
import { FeeStructureForm } from '../../components/fees/FeeStructureForm';
import { FeeStructureCard } from '../../components/fees/FeeStructureCard';
import { GradientButton } from '../../components/ui/GradientButton';
import { useDeleteFeeStructure, useFeeStructures } from '../../hooks/useFees';

type ViewMode = 'list' | 'grid';

export default function FeeStructuresPage() {
  const [showForm, setShowForm] = useState(false);
  const [editingFeeStructure, setEditingFeeStructure] = useState<FeeStructure | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const deleteMutation = useDeleteFeeStructure();

  const handleCreateClick = () => {
    setEditingFeeStructure(null);
    setShowForm(true);
  };

  const handleEditClick = (feeStructure: FeeStructure) => {
    setEditingFeeStructure(feeStructure);
    setShowForm(true);
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditingFeeStructure(null);
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingFeeStructure(null);
  };

  const handleDelete = async (id: number, feeName: string) => {
    if (
      window.confirm(
        `Are you sure you want to delete "${feeName}"? This action cannot be undone and will fail if there are associated fee records.`
      )
    ) {
      try {
        await deleteMutation.mutateAsync(id);
        alert('Fee structure deleted successfully');
      } catch (error) {
        console.error('Failed to delete fee structure:', error);
        alert('Failed to delete fee structure. Please try again.');
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50">
      {/* Background */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-200 rounded-full blur-3xl opacity-30 animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-pink-200 rounded-full blur-3xl opacity-30 animate-pulse" />
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex justify-between items-center mb-2">
            <h1 className="text-4xl font-bold text-gray-900">Fee Structures</h1>
            <div className="flex gap-3">
              {/* View Mode Toggle */}
              <div className="flex bg-white/80 rounded-full p-1 shadow-lg">
                <button
                  onClick={() => setViewMode('list')}
                  className={`px-4 py-2 rounded-full font-medium transition-all ${
                    viewMode === 'list'
                      ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-md'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  List
                </button>
                <button
                  onClick={() => setViewMode('grid')}
                  className={`px-4 py-2 rounded-full font-medium transition-all ${
                    viewMode === 'grid'
                      ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-md'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Grid
                </button>
              </div>
            </div>
          </div>
          <p className="text-gray-600">
            Manage fee structures for different classes and academic terms
          </p>
        </motion.div>

        {/* List View */}
        {viewMode === 'list' && (
          <FeeStructureList onCreateClick={handleCreateClick} onEditClick={handleEditClick} />
        )}

        {/* Grid View */}
        {viewMode === 'grid' && <GridView onEdit={handleEditClick} onDelete={handleDelete} />}

        {/* Form Modal */}
        {showForm && (
          <FeeStructureForm
            feeStructure={editingFeeStructure}
            onSuccess={handleFormSuccess}
            onCancel={handleFormCancel}
          />
        )}
      </div>
    </div>
  );
}

// Grid View Component
function GridView({
  onEdit,
  onDelete,
}: {
  onEdit: (feeStructure: FeeStructure) => void;
  onDelete: (id: number, feeName: string) => void;
}) {
  const { data, isLoading, error } = useFeeStructures();

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50/50 backdrop-blur-lg rounded-2xl p-6 border border-red-200">
        <p className="text-red-600">Error loading fee structures. Please try again later.</p>
      </div>
    );
  }

  if (!data || data.items.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 text-lg mb-4">No fee structures found</p>
        <GradientButton onClick={() => window.location.reload()}>
          Create Your First Fee Structure
        </GradientButton>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {data.items.map((feeStructure: FeeStructure, index: number) => (
        <motion.div
          key={feeStructure.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
        >
          <FeeStructureCard
            feeStructure={feeStructure}
            onEdit={onEdit}
            onDelete={onDelete}
            showActions={true}
          />
        </motion.div>
      ))}
    </div>
  );
}
