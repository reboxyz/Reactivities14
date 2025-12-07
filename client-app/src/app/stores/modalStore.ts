import { makeAutoObservable, runInAction } from "mobx";

interface IModal {
  open: boolean;
  body: JSX.Element | null;
}

export default class ModalStore {
  modal: IModal = {
    open: false,
    body: null,
  };

  constructor() {
    makeAutoObservable(this);
  }

  openModal = (content: JSX.Element) => {
    runInAction(() => {
      this.modal.open = true;
      this.modal.body = content;
    });
  };

  closeModal = () => {
    runInAction(() => {
      this.modal.open = false;
      this.modal.body = null;
    });
  };
}
