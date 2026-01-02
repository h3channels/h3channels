package metrics

import (
	"net/http"

	"github.com/prometheus/client_golang/prometheus"
	"github.com/prometheus/client_golang/prometheus/promhttp"
)

var (
	connectionsGauge = prometheus.NewGauge(prometheus.GaugeOpts{
		Name: "h3channels_connections_total",
		Help: "Total number of active connections",
	})

	wtSessionsGauge = prometheus.NewGauge(prometheus.GaugeOpts{
		Name: "h3channels_webtransport_sessions",
		Help: "Number of active WebTransport sessions",
	})

	wsSessionsGauge = prometheus.NewGauge(prometheus.GaugeOpts{
		Name: "h3channels_websocket_sessions",
		Help: "Number of active WebSocket sessions",
	})

	subscriptionsGauge = prometheus.NewGauge(prometheus.GaugeOpts{
		Name: "h3channels_subscriptions",
		Help: "Number of active subscriptions",
	})

	publishesCounter = prometheus.NewCounter(prometheus.CounterOpts{
		Name: "h3channels_publishes_total",
		Help: "Total number of messages published",
	})

	datagramsSentCounter = prometheus.NewCounter(prometheus.CounterOpts{
		Name: "h3channels_datagrams_sent_total",
		Help: "Total number of datagrams sent",
	})

	streamMessagesSentCounter = prometheus.NewCounter(prometheus.CounterOpts{
		Name: "h3channels_stream_messages_sent_total",
		Help: "Total number of reliable stream messages sent",
	})

	streamMessagesQueuedCounter = prometheus.NewCounter(prometheus.CounterOpts{
		Name: "h3channels_stream_messages_queued_total",
		Help: "Total number of reliable stream messages queued",
	})

	datagramDropsCounter = prometheus.NewCounter(prometheus.CounterOpts{
		Name: "h3channels_datagram_drops_total",
		Help: "Total number of datagrams dropped",
	})

	authFailuresCounter = prometheus.NewCounter(prometheus.CounterOpts{
		Name: "h3channels_auth_failures_total",
		Help: "Total number of authentication failures",
	})

	rateLimitedCounter = prometheus.NewCounter(prometheus.CounterOpts{
		Name: "h3channels_rate_limited_total",
		Help: "Total number of rate-limited requests",
	})

	backpressureDisconnectsCounter = prometheus.NewCounter(prometheus.CounterOpts{
		Name: "h3channels_backpressure_disconnects_total",
		Help: "Total number of disconnections due to backpressure",
	})
)

func Init() {
	prometheus.MustRegister(connectionsGauge)
	prometheus.MustRegister(wtSessionsGauge)
	prometheus.MustRegister(wsSessionsGauge)
	prometheus.MustRegister(subscriptionsGauge)
	prometheus.MustRegister(publishesCounter)
	prometheus.MustRegister(datagramsSentCounter)
	prometheus.MustRegister(streamMessagesSentCounter)
	prometheus.MustRegister(streamMessagesQueuedCounter)
	prometheus.MustRegister(datagramDropsCounter)
	prometheus.MustRegister(authFailuresCounter)
	prometheus.MustRegister(rateLimitedCounter)
	prometheus.MustRegister(backpressureDisconnectsCounter)
}

func Handler() http.Handler {
	return promhttp.Handler()
}

func IncConnections() {
	connectionsGauge.Inc()
}

func DecConnections() {
	connectionsGauge.Dec()
}

func IncWTSessions() {
	wtSessionsGauge.Inc()
}

func DecWTSessions() {
	wtSessionsGauge.Dec()
}

func IncWSSessions() {
	wsSessionsGauge.Inc()
}

func DecWSSessions() {
	wsSessionsGauge.Dec()
}

func IncSubscriptions() {
	subscriptionsGauge.Inc()
}

func DecSubscriptions() {
	subscriptionsGauge.Dec()
}

func IncPublishes() {
	publishesCounter.Inc()
}

func IncDatagramsSent() {
	datagramsSentCounter.Inc()
}

func IncStreamMessagesSent() {
	streamMessagesSentCounter.Inc()
}

func IncStreamMessagesQueued() {
	streamMessagesQueuedCounter.Inc()
}

func IncDatagramDrops() {
	datagramDropsCounter.Inc()
}

func IncAuthFailures() {
	authFailuresCounter.Inc()
}

func IncRateLimited() {
	rateLimitedCounter.Inc()
}

func IncBackpressureDisconnects() {
	backpressureDisconnectsCounter.Inc()
}

