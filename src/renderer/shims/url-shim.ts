/**
 * Node.js url 模块的浏览器兼容 polyfill
 * pixi-live2d-display 内部依赖了 url 模块，但浏览器环境不支持 require("url")
 * 这里使用浏览器原生的 URL API 来提供兼容实现
 */

// 浏览器原生 URL 和 URLSearchParams
export { URL, URLSearchParams }

/** 简单的 url.parse 兼容实现 */
export function parse(urlString: string, parseQueryString = false, slashesDenoteHost = false) {
  try {
    const url = new URL(urlString)
    return {
      protocol: url.protocol,
      slashes: url.protocol ? true : null,
      auth: url.username ? `${url.username}:${url.password}` : null,
      host: url.host,
      port: url.port || null,
      hostname: url.hostname,
      hash: url.hash || null,
      search: url.search || null,
      query: parseQueryString ? Object.fromEntries(url.searchParams) : url.search?.slice(1) || null,
      pathname: url.pathname,
      path: url.pathname + (url.search || ''),
      href: url.href
    }
  } catch {
    return {
      protocol: null,
      slashes: null,
      auth: null,
      host: null,
      port: null,
      hostname: null,
      hash: null,
      search: null,
      query: null,
      pathname: urlString,
      path: urlString,
      href: urlString
    }
  }
}

/** 简单的 url.resolve 兼容实现 */
export function resolve(from: string, to: string): string {
  try {
    return new URL(to, from).href
  } catch {
    return to
  }
}

/** 简单的 url.format 兼容实现 */
export function format(urlObject: any): string {
  if (typeof urlObject === 'string') return urlObject
  try {
    const { protocol, hostname, port, pathname, search, hash } = urlObject
    let result = ''
    if (protocol) result += protocol + '//'
    if (hostname) result += hostname
    if (port) result += ':' + port
    if (pathname) result += pathname
    if (search) result += search
    if (hash) result += hash
    return result
  } catch {
    return ''
  }
}

// 默认导出，兼容 CommonJS 的 require("url") 用法
export default {
  URL,
  URLSearchParams,
  parse,
  resolve,
  format
}
