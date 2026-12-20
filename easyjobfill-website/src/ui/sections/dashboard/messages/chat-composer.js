import { useCallback, useState } from 'react';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';

import { useRouter } from 'src/ui/hooks/use-router';
import { paths } from 'src/paths';
import { useDispatch } from 'src/database/old';
import { thunks } from 'src/database/old/thunks/chat';

import * as EjfApi from 'src/rest-api/new/easyjobfill-api';
import ReducerActions from 'src/database/new/actions/reducer-actions';
import ReduxStore from 'src/database/new/redux-store';
import { RestApiConstants } from 'src/rest-api/new';
import * as AppUtils from 'src/utils/new/app-utils';
import { ChatComposerRecipients } from './chat-composer-recipients';
import { ChatMessageAdd } from './chat-message-add';

const useRecipients = () => {
  const [recipients, setRecipients] = useState([]);

  const handleRecipientAdd = useCallback((recipient) => {
    setRecipients((prevState) => {
      if (prevState.length > 0) {
        // Only allow 1 user to be added at once.
        return prevState;
      }

      const found = prevState.find((_recipient) => _recipient.id === recipient.id);

      if (found) {
        return prevState;
      }

      return [...prevState, recipient];
    });
  }, []);

  const handleRecipientRemove = useCallback((recipientId) => {
    setRecipients((prevState) => {
      return prevState.filter((recipient) => recipient.id !== recipientId);
    });
  }, []);

  return {
    handleRecipientAdd,
    handleRecipientRemove,
    recipients,
  };
};

export const ChatComposer = (props) => {
  const dispatch = useDispatch();
  const router = useRouter();
  const { handleRecipientAdd, handleRecipientRemove, recipients } = useRecipients();

  const handleSend = useCallback(
    async (body) => {
      let threadId;
      let recpt = recipients[0];
      let mesgObje = {
        messageText: body.trim(),
        sentToUser: {
          id: recpt.id,
          accountType: recpt.accountType,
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
          // Note: currMesgThreads may be undefined (reason for this has not been found);
          if (typeof currMesgThreads === 'undefined') {
            ReduxStore.dispatch(
              ReducerActions.AppState.General.setCurrentlyUsedMessageThreads({
                byId: {},
                allIds: [],
              })
            );
            currMesgThreads = ReduxStore.getState().appState.general.currentlyUsedMessageThreads;
          }
          let found = false;
          for (const key of Object.keys(currMesgThreads.byId)) {
            if (parseInt(key) === responseBodyJson.messageThread.id) {
              found = true;
              router.push(paths.dashboard.messages + `?threadKey=${parseInt(key)}`);
              break;
            }
          }
          if (!found) {
            // Use this if you want to update the thread manually. However, the last message still has to be added.
            let newMesgThreadJsonObje = AppUtils.convertAppMessageThreadResponseJsonToFrameworkJson(
              responseBodyJson.messageThread
            );
            currMesgThreads.byId[responseBodyJson.messageThread.id] = newMesgThreadJsonObje;
            currMesgThreads.allIds.push(newMesgThreadJsonObje.id);
            ReduxStore.dispatch(
              ReducerActions.AppState.General.setCurrentlyUsedMessageThreads(currMesgThreads)
            );
            router.push(
              paths.dashboard.messages + `?threadKey=${responseBodyJson.messageThread.id}`
            );
          }
        } else {
        }

        // setTimeout(() => {
        //     if (refViewFlastList.current) {
        //         refViewFlastList.current.scrollToEnd();
        //     }
        // }, 0);

        // if (success) {
        //     let newMesgObje = {
        //         ...mesgObje,
        //         "id": RandomUtils.generateRandomNumber(10000, 999999),
        //     }
        //     let currDate = new Date();
        //     if (typeof componentValuesMessages === 'undefined') {
        //         setComponentValuesMessages([ newMesgObje ]);
        //     } else {
        //         setComponentValuesMessages([
        //             ...componentValuesMessages,
        //             {
        //                 // Generate a random number for the ID to prevent an error
        //                 // showing on the FlatList.
        //                 'id': RandomUtils.generateRandomNumber(10000, 999999),
        //                 'text': componentValuesSendMessageText,
        //                 'sentAt': currDate.toISOString(),
        //                 'sentFromUser': {
        //                     'accountType': currentUserJsonObject.accountType,
        //                     'id': currentUserJsonObject.id
        //                 }
        //             }
        //         ]);
        //     }

        //     /*
        //     Use this if you want to update the message thread manually rather than
        //     making a request on the message threads screen.
        //     let currMesgThreads = ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.GET_MESSAGE_THREADS].messageThreads;
        // for (const mesgThread of currMesgThreads) {
        //     if (mesgThread.id === props.route.params.messageThread.id) {
        //         mesgThread.lastMessage = {
        //             'sentFromUser': {
        //                 'id': currentUserJsonObject.id,
        //                 'accountType': currentUserJsonObject.accountType,
        //             },
        //             'text': componentValuesSendMessageText,
        //             'sentAt': currDate.toISOString(),
        //             }
        //             break;
        //         }
        //     }
        //     ReduxStore.dispatch(ReducerActions.EjfRequestData.setData(RestApiConstants.RequestUris.GET_MESSAGE_THREADS, {
        //         'messageThreads': currMesgThreads,
        //         'userId': currentUserJsonObject.id,
        //     }));
        //     */
        // } else {
        //     Alert.alert(null, 'Failed to send message: ' + userMessage,
        //           [ { text: 'OK' } ],
        //           { cancelable: false }
        //     );
        // }
      });

      // try {
      //     // Handle send message and redirect to the new thread
      //     threadId = await dispatch(
      //         thunks.addMessage({
      //             recipientIds,
      //             body,
      //         })
      //     );
      // } catch (err) {
      //     console.error(err);
      //     return;
      // }

      //router.push(paths.dashboard.messages);
      // router.push(paths.dashboard.messages + `?threadKey=${threadId}`);
    },
    [dispatch, router, recipients]
  );

  const canAddMessage = recipients.length > 0;

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        flexGrow: 1,
      }}
      {...props}
    >
      <ChatComposerRecipients
        onRecipientAdd={handleRecipientAdd}
        onRecipientRemove={handleRecipientRemove}
        recipients={recipients}
      />
      <Divider />
      <Box sx={{ flexGrow: 1 }} />
      <Divider />
      <ChatMessageAdd
        disabled={!canAddMessage}
        onSend={handleSend}
      />
    </Box>
  );
};
