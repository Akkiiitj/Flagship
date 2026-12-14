// src/pages/MayaPage.js
import React, { useState } from 'react';
import {
  Container,
  Typography,
  Button,
  CircularProgress,
  Box,
  List,
  ListItem,
  ListItemText
} from '@mui/material';
import VoiceService from '../services/api/voiceService';

function MayaPage() {
  const [loading, setLoading] = useState(false);
  const [isTalking, setIsTalking] = useState(false);
  const [conversation, setConversation] = useState([]);

  const handleStart = async () => {
    setLoading(true);
    try {
      const data = await VoiceService.startVoiceChat();
      setIsTalking(true);
      console.log(data.message);
    } catch (error) {
      console.error('Failed to start chat:', error);
      alert('Could not start the voice chat');
    } finally {
      setLoading(false);
    }
  };

  const handleStop = async () => {
    setLoading(true);
    try {
      const data = await VoiceService.stopVoiceChat();
      setIsTalking(false);
      setConversation(data.conversation || []);
    } catch (error) {
      console.error('Failed to stop chat:', error);
      alert('Could not stop the voice chat');
    } finally {
      setLoading(false);
    }
  };

  return React.createElement(
    Container,
    { maxWidth: 'sm', sx: { mt: 5 } },
    React.createElement(
      Typography,
      { variant: 'h4', align: 'center', gutterBottom: true },
      '🎙️ Talk to Maya'
    ),
    React.createElement(
      Box,
      { display: 'flex', justifyContent: 'center', gap: 2, mt: 3 },
      React.createElement(
        Button,
        {
          variant: 'contained',
          color: 'primary',
          onClick: handleStart,
          disabled: isTalking || loading
        },
        'Start Chat'
      ),
      React.createElement(
        Button,
        {
          variant: 'outlined',
          color: 'error',
          onClick: handleStop,
          disabled: !isTalking || loading
        },
        'Stop Chat'
      )
    ),
    loading &&
      React.createElement(
        Box,
        { display: 'flex', justifyContent: 'center', mt: 2 },
        React.createElement(CircularProgress, null)
      ),
    conversation.length > 0 &&
      React.createElement(
        Box,
        { mt: 4 },
        React.createElement(
          Typography,
          { variant: 'h6', gutterBottom: true },
          '📝 Conversation Log'
        ),
        React.createElement(
          List,
          null,
          conversation.map((line, index) =>
            React.createElement(
              ListItem,
              { key: index },
              React.createElement(ListItemText, { primary: `• ${line}` })
            )
          )
        )
      )
  );
}

export default MayaPage;
