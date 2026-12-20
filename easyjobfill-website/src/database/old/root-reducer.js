import { combineReducers } from '@reduxjs/toolkit';

import { reducer as calendarReducer } from 'src/database/old/slices/calendar';
import { reducer as chatReducer } from 'src/database/old/slices/chat';
import { reducer as kanbanReducer } from 'src/database/old/slices/kanban';
import { reducer as mailReducer } from 'src/database/old/slices/mail';

export const rootReducer = combineReducers({
  calendar: calendarReducer,
  chat: chatReducer,
  kanban: kanbanReducer,
  mail: mailReducer,
});
