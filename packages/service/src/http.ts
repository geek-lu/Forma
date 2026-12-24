/**
 * [INPUT]: 接收请求配置、请求拦截器、响应拦截器和可替换传输器
 * [OUTPUT]: 导出可定制的 HTTP 服务、请求类型、响应类型和创建工厂
 * [POS]: @forma-mf/service 的 HTTP 能力层，不解释业务响应体和业务状态码
 */

export type HttpRequest = {
    url: string;
    method: string;
    headers: Headers;
    body?: BodyInit | null;
    signal?: AbortSignal;
};

export type HttpResponse<T = unknown> = {
    status: number;
    statusText: string;
    headers: Headers;
    data: T;
    raw?: Response;
};

export type HttpRequestInterceptor =
    (request: HttpRequest) => HttpRequest | Promise<HttpRequest>;

export type HttpResponseInterceptor =
    (response: HttpResponse) => unknown | Promise<unknown>;

export type HttpTransport =
    (request: HttpRequest) => Promise<HttpResponse>;

export type HttpRequestOptions = {
    method?: string;
    headers?: HeadersInit;
    body?: BodyInit | null;
    signal?: AbortSignal;
};

export type HttpOptions = {
    baseUrl?: string | URL;
    fetch?: typeof globalThis.fetch;
    transport?: HttpTransport;
    requestInterceptors?: readonly HttpRequestInterceptor[];
    responseInterceptors?: readonly HttpResponseInterceptor[];
};

export type HttpService = {
    request<T = unknown>(url: string, options?: HttpRequestOptions): Promise<T>;
    get<T = unknown>(url: string, options?: Omit<HttpRequestOptions, 'method' | 'body'>): Promise<T>;
    post<T = unknown>(url: string, body?: BodyInit | null, options?: Omit<HttpRequestOptions, 'method' | 'body'>): Promise<T>;
};

function resolveUrl(baseUrl: string | URL | undefined, path: string): string {
    if (!baseUrl) return path;
    return new URL(path, baseUrl).href;
}

async function parseResponse(response: Response): Promise<HttpResponse> {
    const contentType = response.headers.get('content-type') ?? '';
    let data: unknown = null;

    if (response.status !== 204) {
        if (contentType.includes('json')) data = await response.json();
        else data = await response.text();
    }

    return {
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
        data,
        raw: response,
    };
}

export function createHttp(options: HttpOptions = {}): HttpService {
    const fetcher = options.fetch ?? globalThis.fetch;
    const transport = options.transport ?? (async request => {
        if (!fetcher) throw new Error('当前环境没有 fetch，请传入 fetch 或 transport');
        return parseResponse(await fetcher(request.url, {
            method: request.method,
            headers: request.headers,
            body: request.body,
            signal: request.signal,
        }));
    });
    const requestInterceptors = [...(options.requestInterceptors ?? [])];
    const responseInterceptors = [...(options.responseInterceptors ?? [])];

    async function request<T>(url: string, requestOptions: HttpRequestOptions = {}): Promise<T> {
        let request: HttpRequest = {
            url: resolveUrl(options.baseUrl, url),
            method: requestOptions.method ?? 'GET',
            headers: new Headers(requestOptions.headers),
            body: requestOptions.body,
            signal: requestOptions.signal,
        };

        for (const interceptor of requestInterceptors) request = await interceptor(request);

        let result: unknown = await transport(request);
        for (const interceptor of responseInterceptors) {
            result = await interceptor(result as HttpResponse);
        }

        return (isHttpResponse(result) ? result.data : result) as T;
    }

    return {
        request,
        get: (url, requestOptions) => request(url, {...requestOptions, method: 'GET'}),
        post: (url, body, requestOptions) => request(url, {...requestOptions, method: 'POST', body}),
    };
}

function isHttpResponse(value: unknown): value is HttpResponse {
    return !!value
        && typeof value === 'object'
        && 'status' in value
        && 'data' in value;
}
