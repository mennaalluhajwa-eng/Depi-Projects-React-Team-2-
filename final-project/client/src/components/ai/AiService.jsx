import React from 'react';
import { AiAssistantPanel } from './AiAssistantPanel';

const AiService = ({ documentName = '', documentContent = '', selectedText = '' }) => {
  return (
    <AiAssistantPanel
      documentName={documentName}
      documentContent={documentContent}
      selectedText={selectedText}
    />
  );
};

export default AiService;
