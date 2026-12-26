// A single local origin. No model download, tools, access to project files or chat history.
const HOST = 'http://127.0.0.1:11434';
const ROLES = { lead: 'quản lý', ops: 'vận hành', care: 'chăm sóc khách hàng' };

export function ollamaTutor(model, fetchImpl) {
  // Deliberately accept simple, locally installed GGUF tags only.
  if (!/^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,99}$/.test(model || '') || /cloud/i.test(model)) return null;
  async function invoke(path, body, signal) {
    const res = await fetchImpl(HOST + path, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body), redirect: 'error', signal
    });
    if (!res.ok) throw new Error('ollama_unavailable');
    return res.json();
  }
  return async ({ role, message, answer }, signal) => {
    const meta = await invoke('/api/show', { model }, signal);
    if (meta.remote_host || meta.remote_model || meta.details?.format !== 'gguf' ||
        !meta.model_info?.['general.architecture']) throw new Error('local_model_only');
    const data = await invoke('/api/chat', {
      model, stream: false, options: { temperature: 0.2, num_predict: 140 },
      messages: [
        { role: 'system', content: 'Bạn hướng dẫn thực tập sinh phân tích dữ liệu. Đặt một câu hỏi gợi mở bằng tiếng Việt về cách kiểm tra điều vừa được xác nhận trên bảng đơn hàng. Tối đa 35 từ. Chỉ dùng dữ kiện đã cho. Không nêu đáp án, con số, mã đơn hoặc quy định mới. Chỉ trả câu hỏi.' },
        { role: 'user', content: JSON.stringify({ vai: ROLES[role], cauHoi: message, daXacNhan: answer }) }
      ]
    }, signal);
    if (data.remote_host || data.remote_model || data.done !== true) throw new Error('incomplete_reply');
    return data.message?.content;
  };
}
