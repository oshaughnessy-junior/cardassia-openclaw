FROM docker.io/library/node@sha256:115c0283a4266dd3efe6c0cd3841738842d8fd66fb8b4fd2eebbaee2ff7d27b8
WORKDIR /tmp
COPY worker.mjs /opt/study/worker.mjs
COPY signals /study/signals
COPY noise /study/noise
RUN chmod 755 /study /study/signals /study/noise /opt/study && chmod 444 /study/*/*.json /opt/study/worker.mjs
USER 1000:1000
CMD ["/usr/bin/sleep","infinity"]
