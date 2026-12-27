/// <reference types="vite/client" />
interface Window {
  streamunity?: {
    connectOBS: (config: {address: string; password: string}) => Promise<{ok:boolean;obsVersion?:string;platform?:string;error?:string}>;
    obsStatus: () => Promise<{connected:boolean}>;
    getScenes: () => Promise<{name:string;current:boolean}[]>;
    setScene: (name:string) => Promise<{ok:boolean}>;
    stream: (action:"start"|"stop") => Promise<{ok:boolean}>;
    version: () => Promise<string>;
  }
}
