// components/TestModal.js - CREATE THIS FILE
'use client';

import { useState } from 'react';
import Modal from './ui/Modal';
import Button from './ui/Button';

export default function TestModal() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="p-8">
      <h2 className="text-xl font-bold mb-4">Modal Test Component</h2>
      <Button onClick={() => setIsOpen(true)}>
        Open Test Modal
      </Button>
      
      <Modal 
        isOpen={isOpen} 
        onClose={() => setIsOpen(false)}
        title="Test Modal"
      >
        <div className="p-4">
          <p className="mb-4">If you can see this, the modal component is working!</p>
          <Button onClick={() => setIsOpen(false)}>
            Close Modal
          </Button>
        </div>
      </Modal>
    </div>
  );
}