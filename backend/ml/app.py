
from flask import Flask, request, jsonify
from flask_cors import CORS
from sklearn.linear_model import LinearRegression
import numpy as np

app = Flask(__name__)
CORS(app)


@app.route("/predict", methods=["POST"])
def predict():
    try:
        data = request.get_json(silent=True) or {}
        history = data.get("history", [])

        if not isinstance(history, list):
            return jsonify({
                "status": "error",
                "message": "Activity history must be a list."
            }), 400

        scores = []

        for item in history:
            if not isinstance(item, dict):
                continue

            try:
                score = float(item.get("score"))
                total = float(item.get("total"))

                if (
                    not np.isfinite(score)
                    or not np.isfinite(total)
                    or total <= 0
                    or score < 0
                    or score > total
                    or item.get("completed") is False
                ):
                    continue

                accuracy = (score / total) * 100
                scores.append(accuracy)

            except (TypeError, ValueError):
                continue

        if len(scores) < 5:
            return jsonify({
                "status": "insufficient_data",
                "message": (
                    "Complete at least 5 valid activities "
                    "to generate a preliminary prediction."
                ),
                "activities_required": 5,
                "activities_available": len(scores)
            }), 200

        # Train using the user's actual activity accuracy.
        X = np.arange(len(scores)).reshape(-1, 1)
        y = np.array(scores, dtype=float)

        model = LinearRegression()
        model.fit(X, y)

        # Predict accuracy for the next activity.
        next_activity = np.array([[len(scores)]])
        prediction = model.predict(next_activity)[0]
        prediction = float(np.clip(prediction, 0, 100))

        # Trend is based on the fitted regression slope.
        slope = float(model.coef_[0])

        if slope > 0.5:
            trend = "Improving"
        elif slope < -0.5:
            trend = "Declining"
        else:
            trend = "Stable"

        return jsonify({
            "status": "success",
            "model": "Linear Regression",
            "predicted_accuracy": round(prediction, 2),
            "historical_average": round(float(np.mean(y)), 2),
            "trend": trend,
            "activities_analysed": len(scores),
            "clinical_assessment": False
        }), 200

    except Exception as error:
        app.logger.exception("Prediction error")

        return jsonify({
            "status": "error",
            "message": "Unable to generate the prediction."
        }), 500


if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=8000,
        debug=False
    )
