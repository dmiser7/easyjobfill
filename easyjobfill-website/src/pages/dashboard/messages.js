import { useCallback, useEffect, useRef, useState } from 'react';
import Menu01Icon from '@untitled-ui/icons-react/build/esm/Menu01';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import SvgIcon from '@mui/material/SvgIcon';
import useMediaQuery from '@mui/material/useMediaQuery';

import * as EjfApi from 'src/rest-api/new/easyjobfill-api';
import ReducerActions from 'src/database/new/actions/reducer-actions';
import ReduxStore from 'src/database/new/redux-store';
import { RestApiConstants } from 'src/rest-api/new';
import * as AppUtils from 'src/utils/new/app-utils';
import * as RandomUtils from 'src/utils/new/random-utils';
import { Seo } from 'src/ui/components/seo';
import { useMounted } from 'src/ui/hooks/use-mounted';
import { usePageView } from 'src/ui/hooks/use-page-view';
import { useRouter } from 'src/ui/hooks/use-router';
import { useSearchParams } from 'src/ui/hooks/use-search-params';
import { Layout as DashboardLayout } from 'src/ui/layouts/dashboard';
import { ChatBlank } from 'src/ui/sections/dashboard/messages/chat-blank';
import { ChatComposer } from 'src/ui/sections/dashboard/messages/chat-composer';
import { ChatContainer } from 'src/ui/sections/dashboard/messages/chat-container';
import { ChatSidebar } from 'src/ui/sections/dashboard/messages/chat-sidebar';
import { ChatThread } from 'src/ui/sections/dashboard/messages/chat-thread';
import { useDispatch } from 'src/database/old';
import { thunks } from 'src/database/old/thunks/chat';

/**
 * NOTE:
 * In our case there two possible routes
 * one that contains /messages and one with a messages?threadKey={{threadKey}}
 * if threadKey does not exist, it means that the chat is in compose mode
 */

const useSidebar = () => {
  const searchParams = useSearchParams();
  const mdUp = useMediaQuery((theme) => theme.breakpoints.up('md'));
  const [open, setOpen] = useState(mdUp);

  const handleScreenResize = useCallback(() => {
    if (!mdUp) {
      setOpen(false);
    } else {
      setOpen(true);
    }
  }, [mdUp]);

  useEffect(
    () => {
      handleScreenResize();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [mdUp]
  );

  const handeParamsUpdate = useCallback(() => {
    if (!mdUp) {
      setOpen(false);
    }
  }, [mdUp]);

  useEffect(
    () => {
      handeParamsUpdate();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [searchParams]
  );

  const handleToggle = useCallback(() => {
    setOpen((prevState) => !prevState);
  }, []);

  const handleClose = useCallback(() => {
    setOpen(false);
  }, []);

  return {
    handleToggle,
    handleClose,
    open,
  };
};

const Page = () => {
  const rootRef = useRef(null);
  const router = useRouter();
  const isMounted = useMounted();
  const searchParams = useSearchParams();
  const compose = searchParams.get('compose') === 'true';
  const threadKey = searchParams.get('threadKey') || undefined;
  const sidebar = useSidebar();

  const [componentValueMessageThreads, setComponentValueMessageThreads] = useState();
  const [componentValueCurrentThreadId, setComponentValueCurrentThreadId] = useState();
  const [componentUiUpdaterIncrementor, setComponentUiUpdaterIncrementor] = useState(0);
  const [check, setCheck] = useState(0);

  usePageView();

  class MessageTimerTask {
    static interval;
  }
  function isMessageTimerRunning() {
    return typeof MessageTimerTask.interval !== 'undefined';
  }
  async function startMessageTimer(onPeripheralsReceived) {
    /*
            Note: This interval does not start executing its commands until after one full interval has passed.
        */
    MessageTimerTask.interval = setInterval(async () => {
      let userJsonObje =
        ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user;
      // userJsonObje will be undefined if the user logged out. If we don't check it here,
      // the app may throw an error.
      if (typeof userJsonObje === 'undefined') {
        return;
      }
      let respBody;
      await EjfApi.makeGetMessageThreadsRequestAsync((success, responseBodyJson, userMessage) => {
        if (success) {
          respBody = responseBodyJson;
        }
      });
      if (typeof respBody !== 'undefined') {
        // We have to convert the response body of the get message threads request to the
        // response body format of this web framework. You can find an example of
        // both response bodies at the bottom of this file.
        let newMesgThreadsJsonObjects = [];
        for (const mesgThread of respBody.messageThreads) {
          let convertedJsonObje =
            AppUtils.convertAppMessageThreadResponseJsonToFrameworkJson(mesgThread);
          newMesgThreadsJsonObjects.push(convertedJsonObje);
        }
        let byIdJsonObje = {};
        let allIdsJsonArray = [];
        for (const newMesgThreadsJsonObje of newMesgThreadsJsonObjects) {
          byIdJsonObje[newMesgThreadsJsonObje.id] = newMesgThreadsJsonObje;
          allIdsJsonArray.push(newMesgThreadsJsonObje.id);
        }
        let newMesgThreadsJsonObje = {
          byId: byIdJsonObje,
          allIds: allIdsJsonArray,
        };

        let wasUndefined = typeof componentValueMessageThreads === 'undefined';
        let prevCount =
          typeof componentValueMessageThreads === 'undefined'
            ? 0
            : componentValueMessageThreads.allIds.length;
        let newCount = newMesgThreadsJsonObje.allIds.length;

        setComponentValueMessageThreads(newMesgThreadsJsonObje);
        setComponentValueCurrentThreadId(
          newMesgThreadsJsonObjects.length > 0 ? newMesgThreadsJsonObjects[0].id : 0
        );

        // We need to add the new threads to the database so the correct JSON is retrieved
        // in the other UI sections.
        ReduxStore.dispatch(
          ReducerActions.AppState.General.setCurrentlyUsedMessageThreads(newMesgThreadsJsonObje)
        );

        // if (!wasUndefined && prevCount != newCount) {
        //     setComponentUiUpdaterIncrementor(componentUiUpdaterIncrementor + 1);
        // }
      }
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
    // Note: This useEffect always runs right after the useEffect in chat-sidebar.js.

    setTimeout(function () {
      startMessageTimer();
    }, 2500);

    // Need to check if componentValueMessageThreads is undefined because we use it
    // in one of the arguments for useEffect, and without this check, this useEffect
    // will run in an endless loop.
    if (typeof componentValueMessageThreads === 'undefined') {
      (async () => {
        let respBody;
        await EjfApi.makeGetMessageThreadsRequestAsync((success, responseBodyJson, userMessage) => {
          if (success) {
            respBody = responseBodyJson;
          }
        });
        if (typeof respBody !== 'undefined') {
          // We have to convert the response body of the get message threads request to the
          // response body format of this web framework. You can find an example of
          // both response bodies at the bottom of this file.
          let newMesgThreadsJsonObjects = [];
          for (const mesgThread of respBody.messageThreads) {
            let convertedJsonObje =
              AppUtils.convertAppMessageThreadResponseJsonToFrameworkJson(mesgThread);
            newMesgThreadsJsonObjects.push(convertedJsonObje);
          }
          let byIdJsonObje = {};
          let allIdsJsonArray = [];
          for (const newMesgThreadsJsonObje of newMesgThreadsJsonObjects) {
            byIdJsonObje[newMesgThreadsJsonObje.id] = newMesgThreadsJsonObje;
            allIdsJsonArray.push(newMesgThreadsJsonObje.id);
          }
          let newMesgThreadsJsonObje = {
            byId: byIdJsonObje,
            allIds: allIdsJsonArray,
          };
          setComponentValueMessageThreads(newMesgThreadsJsonObje);
          setComponentValueCurrentThreadId(
            newMesgThreadsJsonObjects.length > 0 ? newMesgThreadsJsonObjects[0].id : 0
          );

          // We need to add the new threads to the database so the correct JSON is retrieved
          // in the other UI sections.
          ReduxStore.dispatch(
            ReducerActions.AppState.General.setCurrentlyUsedMessageThreads(newMesgThreadsJsonObje)
          );
        }
      })();
    }

    return () => {
      if (isMessageTimerRunning()) {
        stopMessageTimer();
        // Just to be safe.
        stopAllTimers();
      }
    };
  }, [threadKey]);

  const view = threadKey ? 'thread' : compose ? 'compose' : 'blank';

  return (
    <>
      <Seo title="Dashboard: Chat" />
      <Divider />
      <Box
        component="main"
        sx={{
          backgroundColor: 'background.paper',
          flex: '1 1 auto',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        <Box
          ref={rootRef}
          sx={{
            bottom: 0,
            display: 'flex',
            left: 0,
            position: 'absolute',
            right: 0,
            top: 0,
          }}
        >
          {typeof componentValueMessageThreads !== 'undefined' && (
            <>
              <ChatSidebar
                threadKey={threadKey}
                container={rootRef.current}
                onClose={sidebar.handleClose}
                open={sidebar.open}
                messageThreads={componentValueMessageThreads}
              />
              <ChatContainer open={sidebar.open}>
                <Box sx={{ p: 2 }}>
                  <IconButton onClick={sidebar.handleToggle}>
                    <SvgIcon>
                      <Menu01Icon />
                    </SvgIcon>
                  </IconButton>
                </Box>
                <Divider />
                {view === 'thread' && <ChatThread threadKey={threadKey} />}
                {view === 'compose' && <ChatComposer />}
                {view === 'blank' && <ChatBlank />}
              </ChatContainer>
            </>
          )}
        </Box>
      </Box>
    </>
  );
};

Page.getLayout = (page) => <DashboardLayout>{page}</DashboardLayout>;

export default Page;

/*
====================================================
  Request formats:
====================================================

----------------------------------------------------
  easyJOBFILL message threads:
----------------------------------------------------
{
    "messageThreads": [
        {
            "initiallySentToUser": {
                "lastName": "Jones",
                "firstName": "Mike",
                "emailAddress": "mikejones35@domain.com",
                "phoneNumber": "8490012121",
                "accountType": "employee",
                "id": 23
            },
            "lastMessage": {
                "text": "No problem.",
                "sentFromUser": {
                    "id": 4,
                    "accountType": "recruiter",
                },
                "sentAt": "2023-12-28T23:43:46.567Z"
            },
            "id": 5371063,
            "initiallySentFromUser": {
                "lastName": "George",
                "firstName": "Henry",
                "emailAddress": "henrygeorge@domain.com",
                "phoneNumber": "8490012121",
                "accountType": "recruiter",
                "id": 4
            }
        },
        {
            "initiallySentToUser": {
                "lastName": "Paul",
                "firstName": "Andrew",
                "emailAddress": "andrewpaul@domain.com",
                "phoneNumber": "2038273012",
                "accountType": "recruiter",
                "id": 6
            },
            "lastMessage": {
                "text": "Mike Burk - 6573224905; Jordan Thomson - 8792736012",
                "sentFromUser": {
                    "id": 6,
                    "accountType": "recruiter",
                },
                "sentAt": "2023-12-25T20:28:46.567Z"
            },
            "id": 8187461,
            "initiallySentFromUser": {
                "lastName": "Jones",
                "firstName": "Mike",
                "emailAddress": "mikejones35@domain.com",
                "phoneNumber": "8490012121",
                "accountType": "employee",
                "id": 23
            }
        },
        {
            "initiallySentToUser": {
                "lastName": "Jones",
                "firstName": "Mike",
                "emailAddress": "mikejones35@domain.com",
                "phoneNumber": "8490012121",
                "accountType": "employee",
                "id": 23
            },
            "lastMessage": {
                "text": "Anytime.",
                "sentFromUser": {
                    "id": 5,
                    "accountType": "recruiter",
                },
                "sentAt": "2023-12-20T21:41:46.567Z"
            },
            "id": 6180283,
            "initiallySentFromUser": {
                "lastName": "Thomas",
                "firstName": "Chris",
                "emailAddress": "christhomas@domain.com",
                "phoneNumber": "8490382141",
                "accountType": "recruiter",
                "id": 5
            }
        }
    ],
    "userId": 23
}

----------------------------------------------------
  Original message threads:
----------------------------------------------------
{
        "byId": {
            "5e867eb9de721aecaccf4f7b": {
                "id": "5e867eb9de721aecaccf4f7b",
                "messages": [
                    {
                        "id": "5e867f0a5bc0ff2bfa07bfa6",
                        "attachments": [],
                        "body": "Hey, nice projects! I really liked the one in react. What's your quote on kinda similar project?",
                        "contentType": "text",
                        "createdAt": 1710315866675,
                        "authorId": "5e86805e2bafd54f66cc95c3"
                    },
                    {
                        "id": "5e867f167d5f78109ae9f2a4",
                        "attachments": [],
                        "body": "I would need to know more details, but my hourly rate stats at $35/hour. Thanks!",
                        "contentType": "text",
                        "createdAt": 1710344666675,
                        "authorId": "5e86809283e28b96d2d38537"
                    },
                    {
                        "id": "5e867f1c9ca72084693528f4",
                        "attachments": [],
                        "body": "Well it's a really easy one, I'm sure we can make it half of the price.",
                        "contentType": "text",
                        "createdAt": 1710679466675,
                        "authorId": "5e86805e2bafd54f66cc95c3"
                    },
                    {
                        "id": "5e867f22fd2e27a09849b4db",
                        "attachments": [],
                        "body": "Then why don't you make it if it's that easy? Sorry I'm not interetes, have fantastic day Adam!",
                        "contentType": "text",
                        "createdAt": 1710686666675,
                        "authorId": "5e86809283e28b96d2d38537"
                    },
                    {
                        "id": "5e867f28a34d45ac6eb5c41f",
                        "attachments": [],
                        "body": "Last offer, $25 per hour",
                        "contentType": "text",
                        "createdAt": 1710690266675,
                        "authorId": "5e86805e2bafd54f66cc95c3"
                    },
                    {
                        "id": "5e867f2dba984a3f78b33526",
                        "attachments": [],
                        "body": "/assets/covers/minimal-1-4x3-small.png",
                        "contentType": "image",
                        "createdAt": 1710693866675,
                        "authorId": "5e86805e2bafd54f66cc95c3"
                    }
                ],
                "participantIds": [
                    "5e86809283e28b96d2d38537",
                    "5e86805e2bafd54f66cc95c3"
                ],
                "type": "ONE_TO_ONE",
                "unreadCount": 2,
                "participants": [
                    {
                        "id": "5e86809283e28b96d2d38537",
                        "name": "Anika Visser"
                    },
                    {
                        "id": "5e86805e2bafd54f66cc95c3",
                        "lastActivity": 1710693866675,
                        "name": "Miron Vitold"
                    }
                ]
            },
            "5e867fa7082c3c5921403a26": {
                "id": "5e867fa7082c3c5921403a26",
                "messages": [
                    {
                        "id": "5e867fc180837d901bd9bca1",
                        "attachments": [],
                        "body": "Hey, would you like to collaborate?",
                        "contentType": "text",
                        "createdAt": 1710437906675,
                        "authorId": "5e8680e60cba5019c5ca6fda"
                    },
                    {
                        "id": "5e8d6fb695df7971237fc173",
                        "attachments": [],
                        "body": "Hi, Merrile!",
                        "contentType": "text",
                        "createdAt": 1710437966675,
                        "authorId": "5e86809283e28b96d2d38537"
                    },
                    {
                        "id": "58825a290eb4d4271a54f188",
                        "attachments": [],
                        "body": "Hello everyone 😀",
                        "contentType": "text",
                        "createdAt": 1710610946675,
                        "authorId": "5e8891ab188cd2855e6029b7"
                    }
                ],
                "participantIds": [
                    "5e86809283e28b96d2d38537",
                    "5e8680e60cba5019c5ca6fda",
                    "5e8891ab188cd2855e6029b7"
                ],
                "type": "GROUP",
                "unreadCount": 0,
                "participants": [
                    {
                        "id": "5e86809283e28b96d2d38537",
                        "name": "Anika Visser"
                    },
                    {
                        "id": "5e8891ab188cd2855e6029b7",
                        "lastActivity": 1710697466675,
                        "name": "Alcides Antonio"
                    },
                    {
                        "id": "5e8680e60cba5019c5ca6fda",
                        "lastActivity": 1710697466675,
                        "name": "Nasimiyu Danai"
                    }
                ]
            }
        },
        "allIds": [
            "5e867eb9de721aecaccf4f7b",
            "5e867fa7082c3c5921403a26"
        ]
    };
}
*/
