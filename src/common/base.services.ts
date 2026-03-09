import axios, { AxiosInstance } from "axios";

export abstract class BaseService {
  protected readonly api: AxiosInstance;

  constructor(baseURL: string, headers: Record<string, string> = {}) {
    this.api = axios.create({
      baseURL,
      headers,
    });
  }
}
