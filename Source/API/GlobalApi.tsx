// Local host
// export const API_BASE_URL = 'http://192.168.1.163:8000';
//export const API_BASE_URL = 'http://192.168.1.140:8000';

// Live server
//export const API_BASE_URL = 'http://182.73.216.91:8000';

// Live server as on 23-12-2026
export const API_BASE_URL = 'http://192.168.1.28:8000'

//Local tunin machine
//export const API_BASE_URL = 'http://192.168.1.131:8000';


export default class GlobalApi {
  //static socket_url = 'ws://http://182.73.216.91:8000/ws/live'; //Production
  static socket_url = 'ws://182.73.216.91:8000/ws/live'; //Production
}
