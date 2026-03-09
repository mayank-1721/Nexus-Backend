import axios from "axios";
export class BaseService {
    constructor(baseURL, headers = {}) {
        this.api = axios.create({
            baseURL,
            headers,
        });
    }
}
