import { makeAutoObservable, runInAction } from "mobx";
import { IUser, IUserFormValues } from "../models/user";
import agent from "../api/agent";
import { store } from "./store";

export default class UserStore {
  user: IUser | null = null;
  refreshTokenTimeout: any;

  constructor() {
    makeAutoObservable(this);
  }

  get isLoggedIn() {
    return !!this.user;
  }

  login = async (creds: IUserFormValues) => {
    try {
      const user = await agent.Account.login(creds);
      store.commonStore.setToken(user.token);
      runInAction(() => {
        this.user = user;
      });
      this.startRefreshTokenTimer(user);
      store.navigateStore.setNavigateToRoute("/activities");
      store.modalStore.closeModal();
    } catch (error) {
      console.log(error);
      throw error; // Note! Let the form catch the error for display
    }
  };

  logout = () => {
    store.commonStore.setToken(null);
    window.localStorage.removeItem("jwt");
    this.user = null;
    store.navigateStore.setNavigateToRoute("/");
    this.stopRefreshTokenTimer();
  };

  getUser = async () => {
    try {
      const user = await agent.Account.current();
      store.commonStore.setToken(user.token);
      runInAction(() => {
        this.user = user;
      });
      this.startRefreshTokenTimer(user);
    } catch (error) {
      console.log(error);
    }
  };

  register = async (creds: IUserFormValues) => {
    try {
      const user = await agent.Account.register(creds);
      store.commonStore.setToken(user.token);
      this.startRefreshTokenTimer(user);
      runInAction(() => {
        this.user = user;
      });
      store.navigateStore.setNavigateToRoute("/activities");
      store.modalStore.closeModal();
    } catch (error) {
      console.log(error);
      throw error; // Note! Let the form catch the error for display
    }
  };

  refreshToken = async () => {
    this.stopRefreshTokenTimer();
    try {
      const user = await agent.Account.refreshToken();
      runInAction(() => (this.user = user));
      store.commonStore.setToken(user.token);
      this.startRefreshTokenTimer(user);
    } catch (error) {
      console.log(error);
    }
  };

  private startRefreshTokenTimer(user: IUser) {
    const SECONDS_THRESHOLD_BEFORE_EXPIRES = 30; // Note! Allowable threshold prior to expiration which should be enough
    const jwtToken = JSON.parse(atob(user.token.split(".")[1])); // Note! Payload in the JWT is the 2nd element
    const expires = new Date(jwtToken.exp * 1000); // Convert milliseconds to seconds by x 1000
    const timeout =
      expires.getTime() - Date.now() - SECONDS_THRESHOLD_BEFORE_EXPIRES * 1000;

    this.refreshTokenTimeout = setTimeout(this.refreshToken, timeout);
  }

  private stopRefreshTokenTimer() {
    clearTimeout(this.refreshTokenTimeout);
  }

  setImage = (image: string) => {
    if (this.user) {
      this.user.image = image;
    }
  };

  setDisplayName = (displayName: string) => {
    if (this.user) {
      this.user.displayName = displayName;
    }
  };
}
