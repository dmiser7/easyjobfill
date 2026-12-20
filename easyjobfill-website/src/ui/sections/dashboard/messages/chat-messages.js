import { useState } from 'react';
import PropTypes from 'prop-types';
import Stack from '@mui/material/Stack';

import * as EjfApi from 'src/rest-api/new/easyjobfill-api';
import ReducerActions from 'src/database/new/actions/reducer-actions';
import ReduxStore from 'src/database/new/redux-store';
import { RestApiConstants } from 'src/rest-api/new';
import { useMockedUser } from 'src/ui/hooks/use-mocked-user';

import { ChatMessage } from './chat-message';

const getAuthor = (message, participants, user) => {
  const participant = participants.find((participant) => participant.id === message.authorId);

  if (!participant) {
    let userJsonObje =
      ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user;
    return {
      name: userJsonObje.firstName + ' ' + userJsonObje.lastName,
      avatar: '/assets/avatars/avatar-blank-user.png',
      isUser: true,
    };
  }

  // Since chat mock db is not synced with external auth providers
  // we set the user details from user auth state instead of thread participants
  if (message.authorId === user.id) {
    return {
      name: 'Me',
      avatar: user.avatar,
      isUser: true,
    };
  }

  return {
    avatar: participant.avatar,
    name: participant.name,
    isUser: false,
  };
};

export const ChatMessages = (props) => {
  const { messages = [], participants = [], ...other } = props;
  const user = useMockedUser();

  return (
    <Stack
      spacing={2}
      sx={{ p: 3 }}
      {...other}
    >
      {messages.map((message) => {
        const author = getAuthor(message, participants, user);

        message.contentType = 'text'; // We're not using images in this version of the app,
        // so set to text by default.

        return (
          <ChatMessage
            authorAvatar={author.avatar}
            authorName={author.name}
            body={message.body}
            contentType={message.contentType}
            createdAt={message.createdAt}
            key={message.id}
            position={author.isUser ? 'right' : 'left'}
          />
        );
      })}
    </Stack>
  );
};

ChatMessages.propTypes = {
  messages: PropTypes.array,
  participants: PropTypes.array,
};
