import { useCallback, useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';

import * as EjfApi from 'src/rest-api/new/easyjobfill-api';
import ReducerActions from 'src/database/new/actions/reducer-actions';
import ReduxStore from 'src/database/new/redux-store';
import { RestApiConstants } from 'src/rest-api/new';
import { chatApi } from 'src/rest-api/old/chat';
import { Scrollbar } from 'src/ui/components/scrollbar';
import { useMockedUser } from 'src/ui/hooks/use-mocked-user';
import { useRouter } from 'src/ui/hooks/use-router';
import { paths } from 'src/paths';
import { useDispatch, useSelector } from 'src/database/old';
import { thunks } from 'src/database/old/thunks/chat';

import { ChatMessageAdd } from './chat-message-add';
import { ChatMessages } from './chat-messages';
import { ChatThreadToolbar } from './chat-thread-toolbar';

const useParticipants = (threadKey) => {
  const router = useRouter();
  const [participants, setParticipants] = useState([]);

  const handleParticipantsGet = useCallback(async () => {
    try {
      const participants = await chatApi.getParticipants({ threadKey });
      setParticipants(participants);
    } catch (err) {
      console.error(err);
      router.push(paths.dashboard.messages);
    }
  }, [router, threadKey]);

  useEffect(
    () => {
      handleParticipantsGet();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [threadKey]
  );

  return participants;
};

const useThread = (threadKey) => {
  const router = useRouter();
  const dispatch = useDispatch();
  const thread = useState();

  const handleThreadGet = useCallback(async () => {
    // If thread key is not a valid key (thread id or contact id)
    // the server throws an error, this means that the user tried a shady route
    // and we redirect them on the home view

    let threadId;

    try {
      threadId = await dispatch(
        thunks.getThread({
          threadKey,
        })
      );
    } catch (err) {
      console.error(err);
      router.push(paths.dashboard.messages);
      return;
    }

    // Set the active thread
    // If the thread exists, then is sets it as active, otherwise it sets is as undefined

    dispatch(
      thunks.setCurrentThread({
        threadId,
      })
    );

    // Mark the thread as seen only if it exists

    if (threadId) {
      dispatch(
        thunks.markThreadAsSeen({
          threadId,
        })
      );
    }
  }, [router, dispatch, threadKey]);

  useEffect(() => {}, [threadKey]);

  return thread;
};

const useMessagesScroll = (thread) => {
  const messagesRef = useRef(null);

  const handleUpdate = useCallback(() => {
    // Thread does not exist
    if (!thread) {
      return;
    }

    // Ref is not used
    if (!messagesRef.current) {
      return;
    }

    const container = messagesRef.current;
    const scrollElement = container.getScrollElement();

    if (scrollElement) {
      scrollElement.scrollTop = container.el.scrollHeight;
    }
  }, [thread]);

  useEffect(
    () => {
      handleUpdate();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [thread]
  );

  return {
    messagesRef,
  };
};

export const ChatThread = (props) => {
  const { threadKey, ...other } = props;
  const router = useRouter();
  const [componentValueLoggedInUser, setComponentValueLoggedInUser] = useState(
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user
  );
  const [componentValueThread, setComponentValueThread] = useState();
  const { messagesRef } = useMessagesScroll(componentValueThread);

  class MessageTimerTask {
    static interval;
  }
  function isMessageTimerRunning() {
    return typeof MessageTimerTask.interval !== 'undefined';
  }
  async function startMessageTimer(onPeripheralsReceived) {
    MessageTimerTask.interval = setInterval(() => {
      componentMakeGetNewMessageThreadsRequest(false);
    }, 5000);
  }
  function stopMessageTimer() {
    if (typeof MessageTimerTask.interval !== 'undefined') {
      clearInterval(MessageTimerTask.interval);
      MessageTimerTask.interval = undefined;
    }
  }
  function stopAllTimers() {
    const intervalId = window.setInterval(function () {}, Number.MAX_SAFE_INTEGER);
    for (let i = 1; i < intervalId; i++) {
      window.clearInterval(i);
    }
  }

  useEffect(() => {
    setTimeout(function () {
      startMessageTimer();
    }, 1250); // Make this interval a little different than in messages.js so
    // requests aren't repeatedly being made at the same time

    componentMakeGetNewMessageThreadsRequest(false);

    return () => {
      if (isMessageTimerRunning()) {
        stopMessageTimer();
        // Just to be safe.
        stopAllTimers();
      }
    };
  }, [threadKey]);

  function scrollChatMessageListToBottom() {
    const container = messagesRef.current;
    const scrollElement = container.getScrollElement();
    if (scrollElement) {
      scrollElement.scrollTop = container.el.scrollHeight;
    }
  }

  async function componentMakeGetNewMessageThreadsRequest(refreshPageAfterFinished) {
    let currMesgThreads = ReduxStore.getState().appState.general.currentlyUsedMessageThreads;
    let foundMesgThread = currMesgThreads.byId[threadKey];
    if (typeof foundMesgThread !== 'undefined') {
      await EjfApi.makeGetMessageThreadMessagesRequestAsync(
        foundMesgThread.id,
        (success, responseBodyJson, userMessage) => {
          if (success) {
            // We need to convert the response JSON to the format of the web
            // framework's. The format can be found at the bottom of the
            // message.js file.
            let newMesgsFrmtd = [];
            for (const mesg of responseBodyJson.messages) {
              newMesgsFrmtd.push({
                id: mesg.id,
                body: mesg.text,
                createdAt: new Date(mesg.sentAt).getTime(),
                authorId: mesg.sentFromUser.id,
              });
            }
            foundMesgThread.messages = newMesgsFrmtd;

            setComponentValueThread(foundMesgThread);
          }
        }
      );
      // We need to add the updated thread to the database so the correct JSON
      // is retrieved in the other UI sections.
      ReduxStore.dispatch(
        ReducerActions.AppState.General.setCurrentlyUsedMessageThreads(currMesgThreads)
      );
    }
    if (refreshPageAfterFinished) {
      router.push(paths.dashboard.messages + `?threadKey=${foundMesgThread.id}`);
      setTimeout(async () => {
        const sleep = (delay) => new Promise((resolve) => setTimeout(resolve, delay));
        for (let i = 0; i < 30; i++) {
          // 100 * 20 = 3000 (3 seconds)
          scrollChatMessageListToBottom();
          await sleep(100); // 50 ms
        }
      }, 400);
    }
  }

  const handleSend = useCallback(
    async (body) => {
      let currMesgThreads = ReduxStore.getState().appState.general.currentlyUsedMessageThreads;
      let foundMesgThread = currMesgThreads.byId[threadKey];
      let participant = foundMesgThread.participants[0];
      let mesgObje = {
        messageText: body.trim(),
        sentToUser: {
          id: participant.id,
          accountType: participant.accountType,
        },
      };
      EjfApi.makeCreateMessageRequestAsync(mesgObje, (success, responseBodyJson, userMessage) => {
        /*
            Example response:
            {
                "messageThread": {
                    "initiallySentToUser": {
                        "lastName": "Jones",
                        "firstName": "Mike",
                        "emailAddress": "mikejones35@domain.com",
                        "phoneNumber": "8490012121",
                        "accountType": "employee",
                        "id": 23
                    },
                    "lastMessage": {
                        "text": "se",
                        "sentAt": "2024-03-23T00:27:55.882Z",
                        "sentFromUser": {
                            "accountType": "recruiter",
                            "id": 5
                        }
                    },
                    "id": 6180283,  <--- Note: May be existing or new message thread; must check
                    "initiallySentFromUser": {
                        "lastName": "Thomas",
                        "firstName": "Chris",
                        "emailAddress": "christhomas@domain.com",
                        "phoneNumber": "8490382141",
                        "accountType": "recruiter",
                        "id": 5
                    }
                }
            */
        if (success) {
          let currMesgThreads = ReduxStore.getState().appState.general.currentlyUsedMessageThreads;
          for (const key of Object.keys(currMesgThreads.byId)) {
            if (parseInt(key) === responseBodyJson.messageThread.id) {
              componentMakeGetNewMessageThreadsRequest(true);
              // Use this to update the thread directly.
              //let currMesgThread = currMesgThreads.byId[key];
              break;
            }
          }
        } else {
        }
      });
    },
    [componentValueThread, componentValueLoggedInUser]
  );

  // Maybe implement a loading state

  return (
    <Stack
      sx={{
        flexGrow: 1,
        overflow: 'hidden',
      }}
      {...other}
    >
      {typeof componentValueThread !== 'undefined' && (
        <>
          <ChatThreadToolbar participants={componentValueThread?.participants} />
          <Divider />
          <Box
            sx={{
              flexGrow: 1,
              overflow: 'hidden',
            }}
          >
            <Scrollbar
              ref={messagesRef}
              sx={{ maxHeight: '100%' }}
            >
              <ChatMessages
                messages={componentValueThread?.messages || []}
                participants={componentValueThread?.participants || []}
              />
            </Scrollbar>
          </Box>
        </>
      )}
      <Divider />
      <ChatMessageAdd onSend={handleSend} />
    </Stack>
  );
};

ChatThread.propTypes = {
  threadKey: PropTypes.string.isRequired,
};
