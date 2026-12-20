/*
 * File:
 *   http-utils.js
 *
 * Description:
 *   HTTP utilities
 *
 * Usage:
 *   await HttpUtils.makePostRequestAsync(<url>, <request body or null>, (responseBody) => {
 *       <code>
 *   });
 */

import { AppConstants } from 'src/constants';
import LangUtils from 'src/utils/new/lang-utils';
import Logger from 'src/utils/new/logger';

const LOG_TAG = 'src/utils/new/http-utils.js';

export async function makePostRequestAsync(uri, requestBody, callback) {
  await makeRequestAsync('GET', uri, requestBody, callback);
}

/**
 * Make a request.
 */
async function makeRequestAsync(httpMethod, uri, requestBody, callback) {
  let response;
  try {
    let reqsHeaders = {
      'Content-Type': 'application/json',
    };

    let usedBody;
    if (requestBody !== null) {
      usedBody = JSON.stringify(requestBody);
    }
    response = await LangUtils.timeout(
      AppConstants.HTTP_REQUEST_TIMEOUT_MS,
      fetch(uri, {
        method: httpMethod,
        headers: reqsHeaders,
        body: usedBody,
      })
    );
  } catch (error) {
    // An error occurred processing the response or response JSON.
    callback(false, undefined, 'Failed to make request. Please try again later.');
    Logger.logError(LOG_TAG, 'Failed to make request to ' + uri + ': ' + error.message);
    return;
  }

  let logText = httpMethod + ' ' + uri + ': ' + response.status;

  if (response === undefined || !response.ok) {
    callback(false, undefined, 'Failed to make request. Please try again later.');
    Logger.logWarn(LOG_TAG, logText);
    return;
  }

  let respBodyJson;
  let respBodyTextHtml;
  if (response.headers.get('content-type').includes('application/json')) {
    try {
      respBodyJson = await response.json();
    } catch (error) {
      callback(false, undefined, 'An error occurred.');
      Logger.logError(
        LOG_TAG,
        'Failed to get response body for request ' + uri + ': ' + error.message
      );
      return;
    }

    // if (respBodyJson.error) {
    //     let userMesg = typeof respBodyJson.error.message === 'undefined' ? 'Error received.' : respBodyJson.error.message;
    //     callback(false, respBodyJson, userMesg);
    //     Logger.logWarn(LOG_TAG, 'An error response was received for request ' + uri + ': ' + JSON.stringify(respBodyJson));
    //     return;
    // }
  } else if (response.headers.get('content-type').includes('text/html')) {
    respBodyTextHtml = await response.text();
  }

  if (response.headers.get('content-type').includes('application/json')) {
    callback(respBodyJson);
  } else {
    callback(respBodyTextHtml);
  }

  if (AppConstants.HTTP_LOG_RESPONSE_BODY) {
    if (response.headers.get('content-type').includes('application/json')) {
      logText += '\n' + JSON.stringify(respBodyJson, null, 4);
    } else {
      logText += '\n <Text/HTML data>';
    }
  }
}

export default {
  makePostRequestAsync,
};
