import os
import json
from flask import Flask, jsonify, request
from flask_cors import CORS

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})

EXAM_FOLDER = os.path.join(os.path.dirname(__file__), 'exams')

# 扫描题库列表
@app.route('/api/exams')
def list_exams():
    exams = []
    if not os.path.exists(EXAM_FOLDER):
        return jsonify([])
    
    for filename in os.listdir(EXAM_FOLDER):
        if filename.endswith('.json'):
            file_path = os.path.join(EXAM_FOLDER, filename)
            try:
                with open(file_path, 'r', encoding='utf-8') as f:
                    data = json.load(f)
                    title = data.get('title', filename.replace('.json', ''))
                    exams.append({
                        "name": title,
                        "filename": filename
                    })
            except Exception as e:
                print(f"读取 {filename} 失败: {e}")
                continue
    
    return jsonify(exams)

# 获取单个题库的所有题目
@app.route('/api/exam/<filename>')
def get_exam(filename):
    file_path = os.path.join(EXAM_FOLDER, filename)
    if not os.path.exists(file_path):
        return jsonify({"error": "题库不存在"}), 404
    with open(file_path, 'r', encoding='utf-8') as f:
        exam_data = json.load(f)
    return jsonify(exam_data)

# 提交判分
@app.route('/api/submit', methods=['POST'])
def submit_answers():
    data = request.get_json()
    filename = data.get('filename')
    user_answers = data.get('answers', {})

    file_path = os.path.join(EXAM_FOLDER, filename)
    if not os.path.exists(file_path):
        return jsonify({"error": "题库不存在"}), 404

    with open(file_path, 'r', encoding='utf-8') as f:
        exam_data = json.load(f)

    questions = exam_data.get('questions', [])
    total = 0
    correct = 0

    for q in questions:
        qid = str(q['id'])
        if qid in user_answers:
            total += 1
            user_ans = user_answers[qid]
            std_ans = q['answer']

            if q['type'] == 'multiple':
                if set(user_ans) == set(std_ans):
                    correct += 1
            elif q['type'] == 'fill':
                if user_ans.strip() in std_ans or user_ans.strip() == std_ans[0]:
                    correct += 1
            else:
                if user_ans == std_ans[0]:
                    correct += 1

    accuracy = round(correct / total * 100, 2) if total > 0 else 0

    return jsonify({
        "score": correct,
        "total": total,
        "accuracy": accuracy
    })

if __name__ == '__main__':
    app.run(debug=True, port=5000)