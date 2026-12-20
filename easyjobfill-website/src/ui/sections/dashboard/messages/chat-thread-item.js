import { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { formatDistanceStrict } from 'date-fns';
import Avatar, { avatarClasses } from '@mui/material/Avatar';
import AvatarGroup from '@mui/material/AvatarGroup';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import * as EjfApi from 'src/rest-api/new/easyjobfill-api';
import ReducerActions from 'src/database/new/actions/reducer-actions';
import ReduxStore from 'src/database/new/redux-store';
import { RestApiConstants } from 'src/rest-api/new';
import { useMockedUser } from 'src/ui/hooks/use-mocked-user';
import { customLocale } from 'src/utils/old/date-locale';

const getLastMessage = (thread) => {
  return thread.messages?.[thread.messages.length - 1];
};

const getRecipients = (participants, userId) => {
  return participants.filter((participant) => participant.id !== userId);
};

const getDisplayName = (recipients) => {
  return recipients.map((participant) => participant.name).join(', ');
};

// const getDisplayContent = (userId, lastMessage) => {
//     if (!lastMessage) {
//         return '';
//     }

//     const author = lastMessage.authorId === userId ? 'Me: ' : '';
//     const message = lastMessage.contentType === 'image' ? 'Sent a photo' : lastMessage.body;

//     return `${author}${message}`;
// };

// const getLastActivity = (lastMessage) => {
//     if (!lastMessage) {
//         return null;
//     }

//     return formatDistanceStrict(lastMessage.createdAt, new Date(), {
//         addSuffix: false,
//         locale: customLocale,
//     });
// };

export const ChatThreadItem = (props) => {
  const { active = false, thread, onSelect, ...other } = props;
  const user = useMockedUser();

  const recipients = getRecipients(thread.participants || [], user.id);
  const displayName = getDisplayName(recipients);
  const groupThread = recipients.length > 1;
  const isUnread = !!(thread.unreadCount && thread.unreadCount > 0);

  const [compValueMessageThread, setCompValueMessageThread] = useState();
  const [compValueThreadItemLastMessage, setCompValueThreadItemLastMessage] = useState();
  const [compValueThreadItemLastMessageAuthor, setCompValueThreadItemLastMessageAuthor] =
    useState();
  const [compValueThreadItemLastMessageSentAt, setCompValueThreadItemLastMessageSentAt] =
    useState();

  useEffect(() => {
    (async () => {
      let userJsonObje =
        ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user;
      if (typeof userJsonObje === 'undefined') {
        return;
      }
      let currMesgThreads = ReduxStore.getState().appState.general.currentlyUsedMessageThreads;
      const sleep = (delay) => new Promise((resolve) => setTimeout(resolve, delay));
      // This loop simply updates the "last message" under the other party's name
      // in the chat thread row item (in the sidebar on the left). We use about
      // 8 seconds to make sure the "last message" gets updated after the message
      // threads request has been made.
      for (let i = 0; i < 8; i++) {
        // 50 * 160 = 100 * 80 = 8000 (8 seconds)
        let currMesgThreads = ReduxStore.getState().appState.general.currentlyUsedMessageThreads;
        let currMesgThread = currMesgThreads.byId[thread.id];
        if (
          typeof currMesgThread !== 'undefined' &&
          typeof currMesgThread.messages !== 'undefined'
        ) {
          let lastMesg = currMesgThread.messages[currMesgThread.messages.length - 1];
          let lastMesgAuthor;
          if (lastMesg.authorId === currMesgThread.participants[0].id) {
            lastMesgAuthor = currMesgThread.participants[0].name;
          } else {
            lastMesgAuthor = 'Me';
          }
          setCompValueThreadItemLastMessage(lastMesg.body);
          setCompValueThreadItemLastMessageAuthor(lastMesgAuthor);
          setCompValueThreadItemLastMessageSentAt(
            formatDistanceStrict(lastMesg.createdAt, new Date(), {
              addSuffix: false,
              locale: customLocale,
            })
          );
          setCompValueMessageThread(currMesgThread);
          break;
        }
        await sleep(50); // 50 ms
      }
    })();
  }, [props]);

  return (
    <Stack
      component="li"
      direction="row"
      onClick={onSelect}
      spacing={2}
      sx={{
        borderRadius: 2.5,
        cursor: 'pointer',
        px: 3,
        py: 2,
        '&:hover': {
          backgroundColor: 'action.hover',
        },
        ...(active && {
          backgroundColor: 'action.hover',
        }),
      }}
      {...other}
    >
      <div>
        <AvatarGroup
          max={2}
          sx={{
            [`& .${avatarClasses.root}`]: groupThread
              ? {
                  height: 26,
                  width: 26,
                  '&:nth-of-type(2)': {
                    mt: '10px',
                  },
                }
              : {
                  height: 36,
                  width: 36,
                },
          }}
        >
          {recipients.map((recipient) => (
            <Avatar
              key={recipient.id}
              src={recipient.avatar || undefined}
            />
          ))}
        </AvatarGroup>
      </div>
      <Box
        sx={{
          flexGrow: 1,
          overflow: 'hidden',
        }}
      >
        <Typography
          noWrap
          variant="subtitle2"
        >
          {displayName}
        </Typography>
        <Stack
          alignItems="center"
          direction="row"
          spacing={1}
        >
          {isUnread && (
            <Box
              sx={{
                backgroundColor: 'primary.main',
                borderRadius: '50%',
                height: 8,
                width: 8,
              }}
            />
          )}
          {typeof compValueMessageThread !== 'undefined' && (
            <Typography
              color="text.secondary"
              noWrap
              sx={{ flexGrow: 1 }}
              variant="subtitle2"
            >
              {compValueThreadItemLastMessageAuthor + ': ' + compValueThreadItemLastMessage}
            </Typography>
          )}
        </Stack>
      </Box>
      {typeof compValueThreadItemLastMessageSentAt !== 'undefined' && (
        <Typography
          color="text.secondary"
          sx={{ whiteSpace: 'nowrap' }}
          variant="caption"
        >
          {compValueThreadItemLastMessageSentAt}
        </Typography>
      )}
    </Stack>
  );
};

ChatThreadItem.propTypes = {
  active: PropTypes.bool,
  onSelect: PropTypes.func,
  thread: PropTypes.object.isRequired,
};
